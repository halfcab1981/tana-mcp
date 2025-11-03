/**
 * Mock axios module for testing
 */
import { vi } from 'vitest';
import { AxiosError, AxiosResponse } from 'axios';

export const createMockAxiosResponse = <T = any>(data: T, status = 200): AxiosResponse<T> => ({
  data,
  status,
  statusText: status === 200 ? 'OK' : 'Error',
  headers: {},
  config: {
    headers: {} as any
  }
});

export const createMockAxiosError = (status: number, statusText: string): AxiosError => {
  const error = new Error(`Request failed with status code ${status}`) as AxiosError;
  error.isAxiosError = true;
  error.response = {
    status,
    statusText,
    data: {},
    headers: {},
    config: {
      headers: {} as any
    }
  };
  error.config = {
    headers: {} as any
  };
  return error;
};

export const mockAxios = {
  post: vi.fn(),
  get: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  isAxiosError: (error: any): error is AxiosError => {
    return error && error.isAxiosError === true;
  }
};
