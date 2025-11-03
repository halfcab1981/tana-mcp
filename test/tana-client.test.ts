/**
 * Unit tests for TanaClient
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TanaClient } from '../src/server/tana-client';
import { TanaConfig, TanaNode } from '../src/types/tana-api';
import { createMockAxiosResponse, createMockAxiosError } from './mocks/axios';
import {
  mockNodeResponse,
  mockMultipleNodesResponse,
  mockEmptyResponse,
  mockSetNameResponse,
  mockPlainNode,
  mockReferenceNode,
  mockDateNode,
  mockUrlNode,
  mockBooleanNode,
  mockFileNode
} from './mocks/tana-api-responses';

// Mock axios module
vi.mock('axios', () => ({
  default: {
    post: vi.fn(),
    isAxiosError: vi.fn((error: any) => error && error.isAxiosError === true)
  },
  isAxiosError: vi.fn((error: any) => error && error.isAxiosError === true)
}));

// Import axios after mocking
import axios from 'axios';
const mockPost = vi.mocked(axios.post);

describe('TanaClient', () => {
  let client: TanaClient;
  const config: TanaConfig = {
    apiToken: 'test-token-123',
    endpoint: 'https://test-endpoint.com/api'
  };

  beforeEach(() => {
    vi.clearAllMocks();
    client = new TanaClient(config);
  });

  describe('constructor', () => {
    it('should initialize with provided config', () => {
      expect(client).toBeDefined();
      expect(client['apiToken']).toBe(config.apiToken);
      expect(client['endpoint']).toBe(config.endpoint);
    });

    it('should use default endpoint when not provided', () => {
      const defaultClient = new TanaClient({ apiToken: 'test-token' });
      expect(defaultClient['endpoint']).toBe('https://europe-west1-tagr-prod.cloudfunctions.net/addToNodeV2');
    });
  });

  describe('createNode', () => {
    it('should create a single node successfully', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockMultipleNodesResponse)
      );

      const result = await client.createNode('target-123', mockPlainNode);

      expect(mockPost).toHaveBeenCalled();
      expect(result).toHaveProperty('nodeId');
      expect(result.nodeId).toBeDefined();
    });

    it('should create node without targetNodeId', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockMultipleNodesResponse)
      );

      const result = await client.createNode(undefined, mockPlainNode);

      expect(mockPost).toHaveBeenCalledWith(
        config.endpoint,
        {
          targetNodeId: undefined,
          nodes: [mockPlainNode]
        },
        expect.any(Object)
      );
      expect(result).toBeDefined();
    });

    it('should throw error when no nodes are returned', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockEmptyResponse)
      );

      await expect(
        client.createNode('target-123', mockPlainNode)
      ).rejects.toThrow('Failed to create node');
    });

    it('should handle API errors', async () => {
      mockPost.mockRejectedValueOnce(
        createMockAxiosError(500, 'Internal Server Error')
      );

      await expect(
        client.createNode('target-123', mockPlainNode)
      ).rejects.toThrow('Tana API error: 500 Internal Server Error');
    });

    it('should handle non-axios errors', async () => {
      const genericError = new Error('Network failure');
      mockPost.mockRejectedValueOnce(genericError);

      await expect(
        client.createNode('target-123', mockPlainNode)
      ).rejects.toThrow('Network failure');
    });
  });

  describe('createNodes', () => {
    it('should create multiple nodes successfully', async () => {
      const nodes: TanaNode[] = [mockPlainNode, mockDateNode, mockReferenceNode];
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockMultipleNodesResponse)
      );

      const result = await client.createNodes('target-123', nodes);

      expect(mockPost).toHaveBeenCalledWith(
        config.endpoint,
        {
          targetNodeId: 'target-123',
          nodes
        },
        expect.any(Object)
      );
      expect(result).toEqual(mockMultipleNodesResponse.children);
      expect(result.length).toBe(3);
    });

    it('should create nodes without targetNodeId', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockMultipleNodesResponse)
      );

      const result = await client.createNodes(undefined, [mockPlainNode]);

      expect(mockPost).toHaveBeenCalledWith(
        config.endpoint,
        {
          targetNodeId: undefined,
          nodes: [mockPlainNode]
        },
        expect.any(Object)
      );
      expect(result).toBeDefined();
    });

    it('should throw error when more than 100 nodes', async () => {
      const tooManyNodes = Array(101).fill(mockPlainNode);

      await expect(
        client.createNodes('target-123', tooManyNodes)
      ).rejects.toThrow('Maximum of 100 nodes can be created in a single request');

      expect(mockPost).not.toHaveBeenCalled();
    });

    it('should handle empty node array', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockEmptyResponse)
      );

      const result = await client.createNodes('target-123', []);

      expect(result).toEqual([]);
    });

    it('should return empty array when response has no children', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse({})
      );

      const result = await client.createNodes('target-123', [mockPlainNode]);

      expect(result).toEqual([]);
    });

    it('should handle various node types', async () => {
      const mixedNodes: TanaNode[] = [
        mockPlainNode,
        mockReferenceNode,
        mockDateNode,
        mockUrlNode,
        mockBooleanNode,
        mockFileNode
      ];

      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockMultipleNodesResponse)
      );

      const result = await client.createNodes('target-123', mixedNodes);

      expect(mockPost).toHaveBeenCalledWith(
        config.endpoint,
        {
          targetNodeId: 'target-123',
          nodes: mixedNodes
        },
        expect.any(Object)
      );
      expect(result).toBeDefined();
    });

    it('should handle API errors during batch creation', async () => {
      mockPost.mockRejectedValueOnce(
        createMockAxiosError(401, 'Unauthorized')
      );

      await expect(
        client.createNodes('target-123', [mockPlainNode, mockDateNode])
      ).rejects.toThrow('Tana API error: 401 Unauthorized');
    });
  });

  describe('setNodeName', () => {
    it('should set node name successfully', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockSetNameResponse)
      );

      const result = await client.setNodeName('node-123', 'Updated Name');

      expect(mockPost).toHaveBeenCalled();
      expect(result).toHaveProperty('nodeId');
    });

    it('should handle response without children array', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse({ nodeId: 'node-123' })
      );

      const result = await client.setNodeName('node-123', 'New Name');

      expect(result).toEqual({ nodeId: 'node-123' });
    });

    it('should handle empty children array', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockEmptyResponse)
      );

      const result = await client.setNodeName('node-123', 'New Name');

      expect(result).toEqual({ nodeId: 'node-123' });
    });

    it('should handle API errors', async () => {
      mockPost.mockRejectedValueOnce(
        createMockAxiosError(404, 'Not Found')
      );

      await expect(
        client.setNodeName('node-123', 'New Name')
      ).rejects.toThrow('Tana API error: 404 Not Found');
    });

    it('should reject empty string as new name', async () => {
      await expect(
        client.setNodeName('node-123', '')
      ).rejects.toThrow();
    });
  });

  describe('error handling', () => {
    it('should properly format axios error messages', async () => {
      const error = createMockAxiosError(401, 'Unauthorized');
      mockPost.mockRejectedValueOnce(error);

      await expect(
        client.createNode('target-123', mockPlainNode)
      ).rejects.toThrow('Tana API error: 401 Unauthorized');
    });

    it('should handle network errors with retries', async () => {
      const networkError = new Error('Network Error');
      (networkError as any).isAxiosError = true;
      (networkError as any).response = undefined;

      // Mock will fail 3 times (max retries)
      mockPost.mockRejectedValue(networkError);

      await expect(
        client.createNode('target-123', mockPlainNode)
      ).rejects.toThrow();
    }, 10000); // Increase timeout for retries

    it('should handle malformed responses gracefully', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse({} as any)
      );

      const result = await client.createNodes('target-123', [mockPlainNode]);
      expect(result).toEqual([]);
    });
  });

  describe('request headers', () => {
    it('should include authorization header with bearer token', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockMultipleNodesResponse)
      );

      await client.createNode('target-123', mockPlainNode);

      expect(mockPost).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token-123'
          })
        })
      );
    });

    it('should include content-type header', async () => {
      mockPost.mockResolvedValueOnce(
        createMockAxiosResponse(mockMultipleNodesResponse)
      );

      await client.createNode('target-123', mockPlainNode);

      expect(mockPost).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
    });
  });
});
