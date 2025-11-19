/**
 * Canonical Transform Hook
 * React hook for transforming data to canonical format
 */
import { useState, useCallback } from 'react';
import type { CanonicalData } from '@/domain/entities';
import { transformToCanonical } from '@/domain/usecases/transformToCanonical';

/**
 * Hook return type
 */
interface UseCanonicalTransformReturn {
  transform: (data: any, schema: string) => Promise<CanonicalData>;
  loading: boolean;
  error?: string;
  result?: CanonicalData;
}

/**
 * Hook for transforming data to canonical format
 * @returns Transform function and state
 */
export function useCanonicalTransform(): UseCanonicalTransformReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<CanonicalData>();

  const transform = useCallback(async (data: any, schema: string): Promise<CanonicalData> => {
    setLoading(true);
    setError(undefined);
    
    try {
      const transformed = await transformToCanonical(data, schema);
      setResult(transformed);
      return transformed;
    } catch (err: any) {
      const errorMessage = err?.message || '数据转换失败';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return { transform, loading, error, result };
}