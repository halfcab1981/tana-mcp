/**
 * Tana API Client
 * A client for interacting with the Tana Input API
 */

import axios, { AxiosError } from 'axios';
import { z } from 'zod';
import {
  TanaAPIRequest,
  TanaAPIResponse,
  TanaConfig,
  TanaCreateNodesRequest,
  TanaNode,
  TanaNodeResponse,
  TanaSetNameRequest
} from '../types/tana-api';
import { logger } from './logger';

// Validation schemas
const Base64Schema = z.string().regex(/^[A-Za-z0-9+/]*={0,2}$/, 'Invalid base64 format');
const UrlSchema = z.string().url();
const NodeNameSchema = z.string()
  .min(1, 'Node name cannot be empty')
  .max(5000, 'Node name exceeds 5000 character limit')
  .refine(
    (name) => {
      // Check for potential injection attacks
      const dangerousPatterns = [
        /<script/i,
        /javascript:/i,
        /on\w+\s*=/i, // event handlers
        /data:text\/html/i
      ];
      return !dangerousPatterns.some(pattern => pattern.test(name));
    },
    'Node name contains potentially dangerous content'
  );

interface RetryConfig {
  maxAttempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  timeoutMs: number;
}

export class TanaClient {
  private readonly apiToken: string;
  private readonly endpoint: string;
  private readonly retryConfig: RetryConfig;

  constructor(config: TanaConfig & { retryConfig?: Partial<RetryConfig> }) {
    // Validate API token
    if (!config.apiToken || config.apiToken.trim().length === 0) {
      throw new Error('API token is required and cannot be empty');
    }

    // Validate token format (should be a reasonable length)
    if (config.apiToken.length < 10 || config.apiToken.length > 500) {
      throw new Error('API token format appears invalid');
    }

    this.apiToken = config.apiToken;

    // Validate endpoint URL if provided
    const endpoint = config.endpoint || 'https://europe-west1-tagr-prod.cloudfunctions.net/addToNodeV2';
    try {
      UrlSchema.parse(endpoint);
    } catch (e) {
      throw new Error(`Invalid endpoint URL: ${endpoint}`);
    }
    this.endpoint = endpoint;

    // Configure retry behavior
    this.retryConfig = {
      maxAttempts: config.retryConfig?.maxAttempts ?? 3,
      initialDelayMs: config.retryConfig?.initialDelayMs ?? 1000,
      maxDelayMs: config.retryConfig?.maxDelayMs ?? 10000,
      timeoutMs: config.retryConfig?.timeoutMs ?? 30000
    };

    logger.info('TanaClient initialized', {
      endpoint: this.endpoint,
      retryConfig: this.retryConfig
    });
  }

  /**
   * Create nodes in Tana
   * @param targetNodeId Optional target node ID to add nodes under
   * @param nodes Array of nodes to create
   * @returns The created nodes
   */
  async createNodes(targetNodeId: string | undefined, nodes: TanaNode[]): Promise<TanaNodeResponse[]> {
    if (nodes.length > 100) {
      throw new Error('Maximum of 100 nodes can be created in a single request');
    }

    // Validate all nodes before making the request
    this.validateNodes(nodes);

    const request: TanaCreateNodesRequest = {
      targetNodeId,
      nodes
    };

    const response = await this.makeRequest(request);
    return response.children || [];
  }

  /**
   * Create a single node in Tana
   * @param targetNodeId Optional target node ID to add the node under
   * @param node Node to create
   * @returns The created node
   */
  async createNode(targetNodeId: string | undefined, node: TanaNode): Promise<TanaNodeResponse> {
    const nodes = await this.createNodes(targetNodeId, [node]);
    if (nodes.length === 0) {
      throw new Error('Failed to create node');
    }
    return nodes[0];
  }

  /**
   * Set the name of a node in Tana
   * @param targetNodeId ID of the node to rename
   * @param newName New name for the node
   * @returns The updated node
   */
  async setNodeName(targetNodeId: string, newName: string): Promise<TanaNodeResponse> {
    // Validate the new name
    NodeNameSchema.parse(newName);

    const request: TanaSetNameRequest = {
      targetNodeId,
      setName: newName
    };

    const response = await this.makeRequest(request);

    // Handle the different response format for setName
    if (response.children && response.children.length > 0) {
      return response.children[0];
    }

    // If the response doesn't match expected format, make a best guess
    return { nodeId: targetNodeId };
  }

  /**
   * Validate nodes before sending to API
   */
  private validateNodes(nodes: TanaNode[]): void {
    for (const node of nodes) {
      // Validate node names
      if ('name' in node && node.name) {
        NodeNameSchema.parse(node.name);
      }

      // Validate base64 file data
      if ('dataType' in node && node.dataType === 'file' && 'file' in node) {
        const fileNode = node as { file: string; filename?: string };

        // Validate base64 format
        Base64Schema.parse(fileNode.file);

        // Check file size (10MB limit for base64 encoded data)
        const maxSizeBytes = 10 * 1024 * 1024;
        const estimatedSize = (fileNode.file.length * 3) / 4; // Rough base64 size estimation
        if (estimatedSize > maxSizeBytes) {
          throw new Error(`File size exceeds 10MB limit (estimated: ${(estimatedSize / 1024 / 1024).toFixed(2)}MB)`);
        }

        // Validate filename if present
        if (fileNode.filename) {
          NodeNameSchema.parse(fileNode.filename);
        }
      }

      // Validate URLs
      if ('dataType' in node && node.dataType === 'url' && 'name' in node && node.name) {
        UrlSchema.parse(node.name);
      }

      // Recursively validate children
      if ('children' in node && Array.isArray(node.children)) {
        this.validateNodes(node.children);
      }
    }
  }

  /**
   * Determine if an error is retryable
   */
  private isRetryableError(error: AxiosError): boolean {
    // Network errors are retryable
    if (!error.response) {
      return true;
    }

    const status = error.response.status;

    // Retry on rate limiting and server errors
    const retryableStatuses = [429, 502, 503, 504];
    return retryableStatuses.includes(status);
  }

  /**
   * Calculate exponential backoff delay
   */
  private calculateBackoffDelay(attempt: number): number {
    const delay = this.retryConfig.initialDelayMs * Math.pow(2, attempt - 1);
    // Add jitter to prevent thundering herd
    const jitter = Math.random() * 0.3 * delay;
    return Math.min(delay + jitter, this.retryConfig.maxDelayMs);
  }

  /**
   * Sleep for specified milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Make a request to the Tana API with timeout and retry logic
   * @param request The request to send
   * @returns The API response
   */
  private async makeRequest(request: TanaAPIRequest): Promise<TanaAPIResponse> {
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= this.retryConfig.maxAttempts; attempt++) {
      try {
        logger.debug(`Tana API request attempt ${attempt}/${this.retryConfig.maxAttempts}`);

        const response = await logger.timeOperation(
          `Tana API ${attempt === 1 ? 'call' : `retry ${attempt - 1}`}`,
          async () => {
            return await axios.post<TanaAPIResponse>(this.endpoint, request, {
              headers: {
                'Authorization': `Bearer ${this.apiToken}`,
                'Content-Type': 'application/json'
              },
              timeout: this.retryConfig.timeoutMs
            });
          }
        );

        logger.info('Tana API request succeeded', {
          attempt,
          statusCode: response.status
        });

        return response.data;
      } catch (error) {
        lastError = error as Error;

        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          const statusText = error.response?.statusText;

          logger.warn('Tana API request failed', {
            attempt,
            status,
            statusText,
            isRetryable: this.isRetryableError(error)
          });

          // Don't retry on client errors (400, 401, 403, 404)
          if (!this.isRetryableError(error)) {
            throw new Error(
              `Tana API error: ${status || 'unknown'} ${statusText || 'Unknown error'}`
            );
          }

          // If we have more attempts, wait before retrying
          if (attempt < this.retryConfig.maxAttempts) {
            const delayMs = this.calculateBackoffDelay(attempt);
            logger.debug(`Retrying after ${delayMs}ms`, { attempt, delayMs });
            await this.sleep(delayMs);
            continue;
          }
        }

        // Not an axios error or out of retries
        throw error;
      }
    }

    // All retries exhausted
    logger.error('Tana API request failed after all retries', lastError);
    throw new Error(
      `Tana API request failed after ${this.retryConfig.maxAttempts} attempts: ${lastError?.message || 'Unknown error'}`
    );
  }
} 