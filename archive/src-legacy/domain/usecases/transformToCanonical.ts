/**
 * 将数据转换为规范格式的用例
 */
export async function transformToCanonical(data: any, schema: string) {
  // TODO: 实现基于schema的转换逻辑
  return {
    ...data,
    transformed: true,
    schema,
    timestamp: new Date().toISOString(),
  };
}
