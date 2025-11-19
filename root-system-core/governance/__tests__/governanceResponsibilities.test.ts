import { describe, it, expect } from 'vitest'; // TODO: Check if this import is used
import { governanceResponsibilities, type Responsibility } from '../governanceResponsibilities';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('GovernanceResponsibilities', () => {
  describe('數據結構驗證', () => {
    it('應該包含 6 個模組責任定義', () => {
      expect(governanceResponsibilities).toHaveLength(6);
    });

    it('每個責任定義都應該有必需的欄位', () => {
      governanceResponsibilities.forEach(resp => {
        expect(resp).toHaveProperty('module');
        expect(resp).toHaveProperty('owns');
        expect(resp).toHaveProperty('boundaries');
        expect(typeof resp.module).toBe('string');
        expect(Array.isArray(resp.owns)).toBe(true);
        expect(Array.isArray(resp.boundaries)).toBe(true);
      });
    });

    it('escalation 欄位應該是可選的陣列', () => {
      governanceResponsibilities.forEach(resp => {
        if (resp.escalation) {
          expect(Array.isArray(resp.escalation)).toBe(true);
          expect(resp.escalation.length).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('模組定義完整性', () => {
    it('應該包含關鍵的治理模組', () => {
      const modules = governanceResponsibilities.map(r => r.module);
      expect(modules).toContain('governanceMeta.ts');
      expect(modules).toContain('evolutionEngine.ts');
      expect(modules).toContain('auditLog.ts');
      expect(modules).toContain('ChannelManager.ts');
      expect(modules).toContain('selectionTransformations.ts');
      expect(modules).toContain('ownershipValidator.ts');
    });

    it('每個模組名稱應該是唯一的', () => {
      const modules = governanceResponsibilities.map(r => r.module);
      const uniqueModules = new Set(modules);
      expect(modules.length).toBe(uniqueModules.size);
    });
  });

  describe('責任範圍驗證', () => {
    it('每個模組都應該有至少一個責任', () => {
      governanceResponsibilities.forEach(resp => {
        expect(resp.owns.length).toBeGreaterThan(0);
      });
    });

    it('每個模組都應該有明確的邊界', () => {
      governanceResponsibilities.forEach(resp => {
        expect(resp.boundaries.length).toBeGreaterThan(0);
      });
    });

    it('owns 和 boundaries 不應該有重疊', () => {
      governanceResponsibilities.forEach(resp => {
        const ownsSet = new Set(resp.owns);
        const boundariesSet = new Set(resp.boundaries);
        const intersection = [...ownsSet].filter(x => boundariesSet.has(x));
        expect(intersection).toHaveLength(0);
      });
    });
  });

  describe('升級路徑驗證', () => {
    it('governanceMeta 應該有升級路徑', () => {
      const meta = governanceResponsibilities.find(r => r.module === 'governanceMeta.ts');
      expect(meta?.escalation).toBeDefined();
      expect(meta?.escalation).toContain('auditLog.ts');
      expect(meta?.escalation).toContain('evolutionEngine.ts');
    });

    it('所有升級路徑應該是有效的字串', () => {
      governanceResponsibilities.forEach(resp => {
        if (resp.escalation) {
          resp.escalation.forEach(path => {
            expect(typeof path).toBe('string');
            expect(path.length).toBeGreaterThan(0);
          });
        }
      });
    });
  });

  describe('特定模組驗證', () => {
    it('governanceMeta.ts 應該負責治理邏輯統一', () => {
      const meta = governanceResponsibilities.find(r => r.module === 'governanceMeta.ts');
      expect(meta?.owns).toContain('治理邏輯統一');
      expect(meta?.owns).toContain('全域政策索引');
      expect(meta?.owns).toContain('最低可用治理基線');
    });

    it('auditLog.ts 不應該決策策略', () => {
      const audit = governanceResponsibilities.find(r => r.module === 'auditLog.ts');
      expect(audit?.boundaries).toContain('不決策策略允許/拒絕');
      expect(audit?.boundaries).toContain('不計算品質分數');
    });

    it('ownershipValidator.ts 應該有 RBAC 升級路徑', () => {
      const validator = governanceResponsibilities.find(r => r.module === 'ownershipValidator.ts');
      expect(validator?.escalation).toContain('RBAC 模組');
    });
  });

  describe('類型安全', () => {
    it('應該符合 Responsibility 類型定義', () => {
      const testResp: Responsibility = {
        module: 'test.ts',
        owns: ['測試責任'],
        boundaries: ['測試邊界'],
        escalation: ['測試升級'],
      };
      expect(testResp.module).toBe('test.ts');
      expect(testResp.owns).toHaveLength(1);
      expect(testResp.boundaries).toHaveLength(1);
      expect(testResp.escalation).toHaveLength(1);
    });
  });
});
