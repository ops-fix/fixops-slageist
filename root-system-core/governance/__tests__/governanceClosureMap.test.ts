import { describe, it, expect } from 'vitest'; // TODO: Check if this import is used
import { governanceClosureMap, type ClosureEntry } from '../governanceClosureMap';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('GovernanceClosureMap', () => {
  describe('數據結構驗證', () => {
    it('應該包含 11 個閉環定義', () => {
      expect(governanceClosureMap).toHaveLength(11);
    });

    it('每個閉環條目都應該有必需的欄位', () => {
      governanceClosureMap.forEach(entry => {
        expect(entry).toHaveProperty('ability');
        expect(entry).toHaveProperty('modules');
        expect(entry).toHaveProperty('closure');
        expect(entry).toHaveProperty('replenishCore');
        expect(typeof entry.ability).toBe('string');
        expect(typeof entry.closure).toBe('boolean');
        expect(typeof entry.replenishCore).toBe('boolean');
      });
    });

    it('notes 欄位應該是可選的', () => {
      governanceClosureMap.forEach(entry => {
        if (entry.notes) {
          expect(typeof entry.notes).toBe('string');
          expect(entry.notes.length).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('能力覆蓋驗證', () => {
    it('應該包含所有核心治理能力', () => {
      const abilities = governanceClosureMap.map(e => e.ability);

      expect(abilities).toContain('治理邏輯統一');
      expect(abilities).toContain('治理工具齊備');
      expect(abilities).toContain('治理閉環形成');
      expect(abilities).toContain('通道整合');
      expect(abilities).toContain('策略注入');
      expect(abilities).toContain('供應鏈驗證');
      expect(abilities).toContain('演化規劃');
      expect(abilities).toContain('提示導引');
      expect(abilities).toContain('決策追溯');
      expect(abilities).toContain('智能感知');
      expect(abilities).toContain('所有權驗證');
    });

    it('能力名稱應該是唯一的', () => {
      const abilities = governanceClosureMap.map(e => e.ability);
      const uniqueAbilities = new Set(abilities);
      expect(abilities.length).toBe(uniqueAbilities.size);
    });
  });

  describe('閉環狀態驗證', () => {
    it('所有能力都應該形成閉環', () => {
      governanceClosureMap.forEach(entry => {
        expect(entry.closure).toBe(true);
      });
    });

    it('所有能力都應該回補核心', () => {
      governanceClosureMap.forEach(entry => {
        expect(entry.replenishCore).toBe(true);
      });
    });
  });

  describe('模組映射驗證', () => {
    it('modules 可以是字串或陣列', () => {
      governanceClosureMap.forEach(entry => {
        expect(typeof entry.modules === 'string' || Array.isArray(entry.modules)).toBe(true);
      });
    });

    it('陣列模組至少包含一個元素', () => {
      governanceClosureMap.forEach(entry => {
        if (Array.isArray(entry.modules)) {
          expect(entry.modules.length).toBeGreaterThan(0);
        }
      });
    });

    it('治理邏輯統一應該對應 governanceMeta.ts', () => {
      const entry = governanceClosureMap.find(e => e.ability === '治理邏輯統一');
      expect(entry?.modules).toBe('governanceMeta.ts');
    });

    it('治理工具齊備應該包含多個模組', () => {
      const entry = governanceClosureMap.find(e => e.ability === '治理工具齊備');
      expect(Array.isArray(entry?.modules)).toBe(true);
      if (Array.isArray(entry?.modules)) {
        expect(entry.modules).toContain('evolutionEngine.ts');
        expect(entry.modules).toContain('auditLog.ts');
        expect(entry.modules).toContain('validators/');
      }
    });
  });

  describe('特殊備註驗證', () => {
    it('治理閉環形成應該有備註說明', () => {
      const entry = governanceClosureMap.find(e => e.ability === '治理閉環形成');
      expect(entry?.notes).toBeDefined();
      expect(entry?.notes).toContain('修復完成後注入形成閉環');
    });

    it('有備註的條目應該提供有用信息', () => {
      governanceClosureMap.forEach(entry => {
        if (entry.notes) {
          expect(entry.notes.length).toBeGreaterThan(5);
        }
      });
    });
  });

  describe('能力完整性驗證', () => {
    it('每個能力都應該映射到至少一個模組', () => {
      governanceClosureMap.forEach(entry => {
        if (typeof entry.modules === 'string') {
          expect(entry.modules.length).toBeGreaterThan(0);
        } else {
          expect(entry.modules.length).toBeGreaterThan(0);
        }
      });
    });

    it('供應鏈驗證應該包含安全相關模組', () => {
      const entry = governanceClosureMap.find(e => e.ability === '供應鏈驗證');
      expect(Array.isArray(entry?.modules)).toBe(true);
      if (Array.isArray(entry?.modules)) {
        expect(entry.modules).toContain('sbom/');
        expect(entry.modules).toContain('hash/');
        expect(entry.modules).toContain('attestation.ts');
      }
    });

    it('演化規劃應該包含版本相關模組', () => {
      const entry = governanceClosureMap.find(e => e.ability === '演化規劃');
      expect(Array.isArray(entry?.modules)).toBe(true);
      if (Array.isArray(entry?.modules)) {
        expect(entry.modules).toContain('evolutionEngine.ts');
        expect(entry.modules).toContain('versioning.ts');
      }
    });
  });

  describe('類型安全', () => {
    it('應該符合 ClosureEntry 類型定義', () => {
      const testEntry: ClosureEntry = {
        ability: '測試能力',
        modules: 'test.ts',
        closure: true,
        replenishCore: true,
        notes: '測試備註',
      };
      expect(testEntry.ability).toBe('測試能力');
      expect(testEntry.closure).toBe(true);
    });

    it('應該支援模組陣列', () => {
      const testEntry: ClosureEntry = {
        ability: '測試能力',
        modules: ['test1.ts', 'test2.ts'],
        closure: true,
        replenishCore: true,
      };
      expect(Array.isArray(testEntry.modules)).toBe(true);
      expect(testEntry.modules).toHaveLength(2);
    });
  });
});
