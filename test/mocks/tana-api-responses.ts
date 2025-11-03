/**
 * Mock Tana API responses for testing
 */
import {
  TanaAPIResponse,
  TanaNodeResponse,
  TanaNode,
  TanaPlainNode,
  TanaReferenceNode,
  TanaDateNode,
  TanaUrlNode,
  TanaBooleanNode,
  TanaFileNode
} from '../../src/types/tana-api';

export const mockNodeResponse: TanaNodeResponse = {
  nodeId: 'node-123',
  name: 'Test Node',
  description: 'Test description'
};

export const mockMultipleNodesResponse: TanaAPIResponse = {
  children: [
    { nodeId: 'node-1', name: 'Node 1' },
    { nodeId: 'node-2', name: 'Node 2' },
    { nodeId: 'node-3', name: 'Node 3' }
  ]
};

export const mockEmptyResponse: TanaAPIResponse = {
  children: []
};

export const mockNestedNodeResponse: TanaAPIResponse = {
  children: [
    {
      nodeId: 'parent-1',
      name: 'Parent Node',
      children: [
        { nodeId: 'child-1', name: 'Child 1' },
        { nodeId: 'child-2', name: 'Child 2' }
      ]
    }
  ]
};

export const mockSetNameResponse: TanaAPIResponse = {
  children: [
    { nodeId: 'node-123', name: 'Updated Name' }
  ]
};

// Mock node fixtures for creating various types
export const mockPlainNode: TanaPlainNode = {
  name: 'Test Plain Node',
  description: 'This is a test plain node',
  supertags: [{ id: 'tag-1' }]
};

export const mockReferenceNode: TanaReferenceNode = {
  dataType: 'reference',
  id: 'ref-node-123'
};

export const mockDateNode: TanaDateNode = {
  dataType: 'date',
  name: '2024-01-01',
  description: 'Test date'
};

export const mockUrlNode: TanaUrlNode = {
  dataType: 'url',
  name: 'https://example.com',
  description: 'Test URL'
};

export const mockBooleanNode: TanaBooleanNode = {
  dataType: 'boolean',
  name: 'Test Task',
  value: false,
  description: 'Test checkbox'
};

export const mockFileNode: TanaFileNode = {
  dataType: 'file',
  file: 'base64encodeddata',
  filename: 'test.pdf',
  contentType: 'application/pdf'
};

export const mockFieldNode = {
  type: 'field' as const,
  attributeId: 'attr-123',
  children: [mockPlainNode]
};

export const mockComplexNode: TanaPlainNode = {
  name: 'Complex Node',
  description: 'Node with nested structure',
  supertags: [{ id: 'tag-1', fields: { priority: 'high' } }],
  children: [
    mockPlainNode,
    mockDateNode,
    mockFieldNode as any
  ]
};
