/**
 * Canonical Service Module
 * Handles canonical data transformation and management
 */
import { api } from '../client'; // TODO: Check if this import is used
import type { ApiResponse } from '../types';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * Canonical data interface
 */
export interface CanonicalData {
  id?: string;
  data: any;
  schema: string;
  metadata?: Record<string, any>;
}

/**
 * Canonical service API
 */
export const canonicalService = {
  /**
   * Transform data to canonical format
   * @param data - Data to transform
   * @param schema - Schema to use for transformation
   * @returns Transformed canonical data
   */
  async transform(data: any, schema: string): Promise<CanonicalData> {
    const { data: response } = await api.post<ApiResponse<CanonicalData>>('/canonical/transform', {
      data,
      schema,
    });

    if (!response.success) {
      throw new Error(response.message || '数据转换失败');
    }

    return response.data;
  },

  /**
   * Get canonical schema
   * @param schemaName - Name of the schema
   * @returns Schema definition
   */
  async getSchema(schemaName: string): Promise<any> {
    const { data: response } = await api.get<ApiResponse<any>>(`/canonical/schemas/${schemaName}`);

    if (!response.success) {
      throw new Error(response.message || '获取架构失败');
    }

    return response.data;
  },

  /**
   * List available schemas
   * @returns List of available schemas
   */
  async listSchemas(): Promise<string[]> {
    const { data: response } = await api.get<ApiResponse<string[]>>('/canonical/schemas');

    if (!response.success) {
      throw new Error(response.message || '获取架构列表失败');
    }

    return response.data;
  },

  /**
   * Validate data against schema
   * @param data - Data to validate
   * @param schema - Schema to validate against
   * @returns Validation result
   */
  async validate(data: any, schema: string): Promise<{ valid: boolean; errors?: string[] }> {
    const { data: response } = await api.post<ApiResponse<{ valid: boolean; errors?: string[] }>>(
      '/canonical/validate',
      { data, schema }
    );

    if (!response.success) {
      throw new Error(response.message || '数据验证失败');
    }

    return response.data;
  },
};

export default canonicalService;
