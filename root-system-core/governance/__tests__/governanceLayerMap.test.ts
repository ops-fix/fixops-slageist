import { describe, it, expect } from 'vitest'; // TODO: Check if this import is used
import { GovernanceLayers, type GovernanceLayer } from '../governanceLayerMap';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('GovernanceLayerMap', () => {
  describe('GovernanceLayers 常數', () => {
    it('應該包含所有 11 個治理層級', () => {
      const layers = Object.keys(GovernanceLayers);
      expect(layers).toHaveLength(11);
    });

    it('應該包含正確的層級鍵值', () => {
      expect(GovernanceLayers).toHaveProperty('global');
      expect(GovernanceLayers).toHaveProperty('tooling');
      expect(GovernanceLayers).toHaveProperty('closure');
      expect(GovernanceLayers).toHaveProperty('channel');
      expect(GovernanceLayers).toHaveProperty('policy');
      expect(GovernanceLayers).toHaveProperty('security');
      expect(GovernanceLayers).toHaveProperty('evolution');
      expect(GovernanceLayers).toHaveProperty('ui');
      expect(GovernanceLayers).toHaveProperty('docs');
      expect(GovernanceLayers).toHaveProperty('sensing');
      expect(GovernanceLayers).toHaveProperty('identity');
    });

    it('應該使用中文層級名稱', () => {
      expect(GovernanceLayers.global).toBe('全域');
      expect(GovernanceLayers.tooling).toBe('工具層');
      expect(GovernanceLayers.closure).toBe('回補層');
      expect(GovernanceLayers.channel).toBe('通道層');
      expect(GovernanceLayers.policy).toBe('策略層');
      expect(GovernanceLayers.security).toBe('安全層');
      expect(GovernanceLayers.evolution).toBe('演化層');
      expect(GovernanceLayers.ui).toBe('UI 層');
      expect(GovernanceLayers.docs).toBe('文件層');
      expect(GovernanceLayers.sensing).toBe('感知層');
      expect(GovernanceLayers.identity).toBe('身份層');
    });

    it('應該沒有重複的層級值', () => {
      const values = Object.values(GovernanceLayers);
      const uniqueValues = new Set(values);
      expect(values).toHaveLength(uniqueValues.size);
    });
  });

  describe('GovernanceLayer 類型', () => {
    it('應該接受有效的層級值', () => {
      const validLayer: GovernanceLayer = '全域';
      expect(validLayer).toBe('全域');
    });

    it('應該包含所有層級作為聯合類型', () => {
      const layers: GovernanceLayer[] = [
        '全域',
        '工具層',
        '回補層',
        '通道層',
        '策略層',
        '安全層',
        '演化層',
        'UI 層',
        '文件層',
        '感知層',
        '身份層',
      ];
      expect(layers).toHaveLength(11);
    });
  });

  describe('數據完整性', () => {
    it('所有鍵應該是小寫英文', () => {
      Object.keys(GovernanceLayers).forEach(key => {
        expect(key).toMatch(/^[a-z]+$/);
      });
    });

    it('所有值應該是中文字符串', () => {
      Object.values(GovernanceLayers).forEach(value => {
        expect(typeof value).toBe('string');
        expect(value.length).toBeGreaterThan(0);
      });
    });

    it('應該可以用於查找映射', () => {
      const layerKey = 'global';
      const layerName = GovernanceLayers[layerKey];
      expect(layerName).toBe('全域');
    });
  });
});
