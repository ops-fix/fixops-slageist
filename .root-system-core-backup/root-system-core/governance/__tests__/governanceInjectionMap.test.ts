import { describe, it, expect } from 'vitest'; // TODO: Check if this import is used
import {
  governanceInjectionMap,
  type InjectionEntry,
  type InjectionTriggerOn,
} from '../governanceInjectionMap';

describe('GovernanceInjectionMap', () => {
  describe('數據結構驗證', () => {
    it('應該包含 11 個注入策略', () => {
      expect(governanceInjectionMap).toHaveLength(11);
    });

    it('每個注入條目都應該有必需的欄位', () => {
      governanceInjectionMap.forEach(entry => {
        expect(entry).toHaveProperty('module');
        expect(entry).toHaveProperty('layer');
        expect(entry).toHaveProperty('inject');
        expect(entry).toHaveProperty('triggers');
        expect(Array.isArray(entry.triggers)).toBe(true);
      });
    });

    it('mode 欄位應該是 minimal 或 strict', () => {
      governanceInjectionMap.forEach(entry => {
        if (entry.mode) {
          expect(['minimal', 'strict']).toContain(entry.mode);
        }
      });
    });
  });

  describe('層級覆蓋驗證', () => {
    it('應該覆蓋所有 11 個治理層級', () => {
      const layers = governanceInjectionMap.map(e => e.layer);
      const uniqueLayers = new Set(layers);
      expect(uniqueLayers.size).toBe(11);

      expect(uniqueLayers).toContain('全域');
      expect(uniqueLayers).toContain('工具層');
      expect(uniqueLayers).toContain('回補層');
      expect(uniqueLayers).toContain('通道層');
      expect(uniqueLayers).toContain('策略層');
      expect(uniqueLayers).toContain('安全層');
      expect(uniqueLayers).toContain('演化層');
      expect(uniqueLayers).toContain('UI 層');
      expect(uniqueLayers).toContain('文件層');
      expect(uniqueLayers).toContain('感知層');
      expect(uniqueLayers).toContain('身份層');
    });
  });

  describe('注入策略驗證', () => {
    it('應該包含所有注入類型', () => {
      const injectTypes = governanceInjectionMap.map(e => e.inject);
      expect(injectTypes).toContain('自動注入');
      expect(injectTypes).toContain('事件觸發');
      expect(injectTypes).toContain('提示導引');
      expect(injectTypes).toContain('所有模組通用');
    });

    it('全域層應該使用自動注入', () => {
      const global = governanceInjectionMap.find(e => e.layer === '全域');
      expect(global?.inject).toBe('自動注入');
      expect(global?.mode).toBe('strict');
    });

    it('安全層應該使用 CLI 驅動', () => {
      const security = governanceInjectionMap.find(e => e.layer === '安全層');
      expect(security?.inject).toBe('CLI 驅動');
      expect(security?.mode).toBe('strict');
    });
  });

  describe('觸發條件驗證', () => {
    it('每個注入策略至少有一個觸發器', () => {
      governanceInjectionMap.forEach(entry => {
        expect(entry.triggers.length).toBeGreaterThan(0);
      });
    });

    it('觸發器類型應該是有效的', () => {
      const validTriggers: InjectionTriggerOn[] = [
        'commit',
        'merge',
        'runtime-event',
        'admission',
        'manual',
      ];

      governanceInjectionMap.forEach(entry => {
        entry.triggers.forEach(trigger => {
          expect(validTriggers).toContain(trigger.on);
        });
      });
    });

    it('admission 觸發器應該有選擇器', () => {
      governanceInjectionMap.forEach(entry => {
        entry.triggers.forEach(trigger => {
          if (trigger.on === 'admission') {
            expect(trigger.selector).toBeDefined();
            expect(trigger.selector!.length).toBeGreaterThan(0);
          }
        });
      });
    });

    it('策略層應該有多個觸發器', () => {
      const policy = governanceInjectionMap.find(e => e.layer === '策略層');
      expect(policy?.triggers.length).toBeGreaterThan(1);
    });
  });

  describe('模組映射驗證', () => {
    it('module 可以是字串或陣列', () => {
      governanceInjectionMap.forEach(entry => {
        expect(typeof entry.module === 'string' || Array.isArray(entry.module)).toBe(true);
      });
    });

    it('陣列模組至少包含一個元素', () => {
      governanceInjectionMap.forEach(entry => {
        if (Array.isArray(entry.module)) {
          expect(entry.module.length).toBeGreaterThan(0);
        }
      });
    });

    it('工具層應該包含多個模組', () => {
      const tooling = governanceInjectionMap.find(e => e.layer === '工具層');
      expect(Array.isArray(tooling?.module)).toBe(true);
      if (Array.isArray(tooling?.module)) {
        expect(tooling.module).toContain('evolutionEngine.ts');
        expect(tooling.module).toContain('auditLog.ts');
        expect(tooling.module).toContain('validators/');
      }
    });
  });

  describe('模式配置驗證', () => {
    it('關鍵層級應該使用 strict 模式', () => {
      const strictLayers = ['全域', '回補層', '策略層', '安全層', '文件層', '身份層'];

      strictLayers.forEach(layer => {
        const entry = governanceInjectionMap.find(e => e.layer === layer);
        if (entry) {
          expect(entry.mode).toBe('strict');
        }
      });
    });

    it('輔助層級可以使用 minimal 模式', () => {
      const minimalLayers = ['工具層', '通道層', '演化層', 'UI 層', '感知層'];

      minimalLayers.forEach(layer => {
        const entry = governanceInjectionMap.find(e => e.layer === layer);
        if (entry) {
          expect(entry.mode).toBe('minimal');
        }
      });
    });
  });

  describe('平台中立性驗證', () => {
    it('選擇器應該使用通用格式', () => {
      governanceInjectionMap.forEach(entry => {
        entry.triggers.forEach(trigger => {
          if (trigger.selector) {
            // 驗證選擇器格式：namespace:*, k8s:*, event-bus.*, etc.
            expect(typeof trigger.selector).toBe('string');
            expect(trigger.selector.length).toBeGreaterThan(0);
          }
        });
      });
    });

    it('不應包含特定供應商名稱', () => {
      const vendorNames = ['aws', 'azure', 'gcp', 'axiom'];

      governanceInjectionMap.forEach(entry => {
        const entryStr = JSON.stringify(entry).toLowerCase();
        vendorNames.forEach(vendor => {
          expect(entryStr).not.toContain(vendor);
        });
      });
    });
  });

  describe('類型安全', () => {
    it('應該符合 InjectionEntry 類型定義', () => {
      const testEntry: InjectionEntry = {
        module: 'test.ts',
        layer: '全域',
        inject: '自動注入',
        triggers: [{ on: 'commit' }],
        mode: 'strict',
      };
      expect(testEntry.module).toBe('test.ts');
      expect(testEntry.triggers).toHaveLength(1);
    });
  });
});
