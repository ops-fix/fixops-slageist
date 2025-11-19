import { describe, it, expect } from 'vitest'; // TODO: Check if this import is used
import {
  governanceCoreMap,
  type GovernanceCoreEntry,
  type ValidatorType,
} from '../governanceCoreMap';
import { GovernanceLayers } from '../governanceLayerMap';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('GovernanceCoreMap', () => {
  describe('數據結構驗證', () => {
    it('應該包含 11 個核心能力條目', () => {
      expect(governanceCoreMap).toHaveLength(11);
    });

    it('每個條目都應該有所有必需欄位', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry).toHaveProperty('id');
        expect(entry).toHaveProperty('ability');
        expect(entry).toHaveProperty('modules');
        expect(entry).toHaveProperty('layer');
        expect(entry).toHaveProperty('inject');
        expect(entry).toHaveProperty('closure');
        expect(entry).toHaveProperty('replenishCore');
        expect(entry).toHaveProperty('version');
        expect(entry).toHaveProperty('mode');
        expect(entry).toHaveProperty('portability');
      });
    });

    it('ID 應該是唯一的', () => {
      const ids = governanceCoreMap.map(e => e.id);
      const uniqueIds = new Set(ids);
      expect(ids.length).toBe(uniqueIds.size);
    });

    it('ID 應該使用 kebab-case 格式', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      });
    });
  });

  describe('層級映射驗證', () => {
    it('所有層級應該來自 GovernanceLayers', () => {
      const validLayers = Object.values(GovernanceLayers);

      governanceCoreMap.forEach(entry => {
        expect(validLayers).toContain(entry.layer);
      });
    });

    it('應該覆蓋所有 11 個層級', () => {
      const layers = governanceCoreMap.map(e => e.layer);
      const uniqueLayers = new Set(layers);
      expect(uniqueLayers.size).toBe(11);
    });

    it('全域層應該有對應的能力', () => {
      const global = governanceCoreMap.find(e => e.layer === GovernanceLayers.global);
      expect(global).toBeDefined();
      expect(global?.ability).toBe('治理邏輯統一');
    });
  });

  describe('版本和模式驗證', () => {
    it('所有條目都應該有版本號', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry.version).toMatch(/^v\d+$/);
      });
    });

    it('模式應該是 minimal 或 strict', () => {
      governanceCoreMap.forEach(entry => {
        expect(['minimal', 'strict']).toContain(entry.mode);
      });
    });

    it('關鍵能力應該使用 strict 模式', () => {
      const strictIds = [
        'unified-governance-logic',
        'closure-formation',
        'policy-injection',
        'supply-chain-verification',
        'decision-traceability',
        'ownership-verification',
      ];

      strictIds.forEach(id => {
        const entry = governanceCoreMap.find(e => e.id === id);
        expect(entry?.mode).toBe('strict');
      });
    });
  });

  describe('可移植性驗證', () => {
    it('每個條目至少支援一個部署目標', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry.portability.length).toBeGreaterThan(0);
      });
    });

    it('部署目標應該是有效的', () => {
      const validTargets = ['kubernetes', 'gitops', 'standalone'];

      governanceCoreMap.forEach(entry => {
        entry.portability.forEach(target => {
          expect(validTargets).toContain(target);
        });
      });
    });

    it('全域能力應該支援所有部署目標', () => {
      const global = governanceCoreMap.find(e => e.id === 'unified-governance-logic');
      expect(global?.portability).toContain('kubernetes');
      expect(global?.portability).toContain('gitops');
      expect(global?.portability).toContain('standalone');
    });
  });

  describe('觸發器驗證', () => {
    it('大多數條目應該有觸發器', () => {
      const withTriggers = governanceCoreMap.filter(e => e.triggers && e.triggers.length > 0);
      expect(withTriggers.length).toBeGreaterThan(8);
    });

    it('觸發器類型應該是有效的', () => {
      const validTypes = ['commit', 'merge', 'runtime-event', 'admission', 'manual'];

      governanceCoreMap.forEach(entry => {
        if (entry.triggers) {
          entry.triggers.forEach(trigger => {
            expect(validTypes).toContain(trigger.on);
          });
        }
      });
    });

    it('策略注入應該有多個觸發器', () => {
      const policy = governanceCoreMap.find(e => e.id === 'policy-injection');
      expect(policy?.triggers?.length).toBeGreaterThan(1);
    });
  });

  describe('驗證器配置驗證', () => {
    it('關鍵能力應該配置驗證器', () => {
      const criticalIds = [
        'unified-governance-logic',
        'policy-injection',
        'supply-chain-verification',
      ];

      criticalIds.forEach(id => {
        const entry = governanceCoreMap.find(e => e.id === id);
        expect(entry?.validators).toBeDefined();
        expect(entry?.validators!.length).toBeGreaterThan(0);
      });
    });

    it('驗證器類型應該是有效的', () => {
      const validTypes: ValidatorType[] = ['conftest', 'opa', 'gatekeeper', 'schema', 'custom'];

      governanceCoreMap.forEach(entry => {
        if (entry.validators) {
          entry.validators.forEach(validator => {
            expect(validTypes).toContain(validator.type);
          });
        }
      });
    });

    it('必需的驗證器應該有 required 標記', () => {
      governanceCoreMap.forEach(entry => {
        if (entry.validators) {
          entry.validators.forEach(validator => {
            if (validator.required !== undefined) {
              expect(typeof validator.required).toBe('boolean');
            }
          });
        }
      });
    });

    it('策略注入應該配置 OPA 和 schema 驗證器', () => {
      const policy = governanceCoreMap.find(e => e.id === 'policy-injection');
      expect(policy?.validators).toBeDefined();

      const types = policy?.validators?.map(v => v.type);
      expect(types).toContain('opa');
      expect(types).toContain('schema');
    });
  });

  describe('證據追蹤驗證', () => {
    it('安全相關能力應該要求證據', () => {
      const security = governanceCoreMap.find(e => e.id === 'supply-chain-verification');
      expect(security?.evidence).toBeDefined();
      expect(security?.evidence).toContain('sbom');
      expect(security?.evidence).toContain('hash');
      expect(security?.evidence).toContain('attestation');
    });

    it('證據類型應該是有效的', () => {
      const validEvidence = ['sbom', 'hash', 'attestation'];

      governanceCoreMap.forEach(entry => {
        if (entry.evidence) {
          entry.evidence.forEach(evidence => {
            expect(validEvidence).toContain(evidence);
          });
        }
      });
    });
  });

  describe('審計配置驗證', () => {
    it('所有條目都應該有審計事件碼', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry.audit).toBeDefined();
        expect(entry.audit?.eventCode).toBeDefined();
        expect(typeof entry.audit?.eventCode).toBe('string');
      });
    });

    it('事件碼應該使用統一格式', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry.audit?.eventCode).toMatch(/^GOV_[A-Z_]+$/);
      });
    });

    it('事件碼應該是唯一的', () => {
      const eventCodes = governanceCoreMap.map(e => e.audit?.eventCode);
      const uniqueCodes = new Set(eventCodes);
      expect(eventCodes.length).toBe(uniqueCodes.size);
    });

    it('審計標籤應該包含層級信息', () => {
      governanceCoreMap.forEach(entry => {
        if (entry.audit?.labels) {
          expect(entry.audit.labels).toHaveProperty('layer');
        }
      });
    });
  });

  describe('閉環和回補驗證', () => {
    it('所有能力都應該形成閉環', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry.closure).toBe(true);
      });
    });

    it('所有能力都應該回補核心', () => {
      governanceCoreMap.forEach(entry => {
        expect(entry.replenishCore).toBe(true);
      });
    });
  });

  describe('平台中立性驗證', () => {
    it('不應包含特定供應商名稱', () => {
      const vendorNames = ['aws', 'azure', 'gcp', 'axiom'];

      governanceCoreMap.forEach(entry => {
        const entryStr = JSON.stringify(entry).toLowerCase();
        vendorNames.forEach(vendor => {
          expect(entryStr).not.toContain(vendor);
        });
      });
    });

    it('應該使用通用術語', () => {
      // 檢查使用 namespace, k8s 等通用術語而非特定平台術語
      const hasGenericTerms = governanceCoreMap.some(entry => {
        const entryStr = JSON.stringify(entry);
        return entryStr.includes('namespace') || entryStr.includes('k8s');
      });
      expect(hasGenericTerms).toBe(true);
    });
  });

  describe('數據完整性和一致性', () => {
    it('能力名稱應該與 ID 對應', () => {
      const mappings = {
        'unified-governance-logic': '治理邏輯統一',
        'tooling-completeness': '治理工具齊備',
        'closure-formation': '治理閉環形成',
        'channel-integration': '通道整合',
        'policy-injection': '策略注入',
        'supply-chain-verification': '供應鏈驗證',
        'evolution-planning': '演化規劃',
        'prompt-guidance': '提示導引',
        'decision-traceability': '決策追溯',
        'sensing-intelligence': '智能感知',
        'ownership-verification': '所有權驗證',
      };

      Object.entries(mappings).forEach(([id, ability]) => {
        const entry = governanceCoreMap.find(e => e.id === id);
        expect(entry?.ability).toBe(ability);
      });
    });

    it('注入策略應該與能力特性匹配', () => {
      // 全域能力應該自動注入
      const global = governanceCoreMap.find(e => e.layer === GovernanceLayers.global);
      expect(global?.inject).toBe('自動注入');

      // UI 層應該使用者互動
      const ui = governanceCoreMap.find(e => e.layer === GovernanceLayers.ui);
      expect(ui?.inject).toBe('使用者互動');
    });
  });

  describe('類型安全', () => {
    it('應該符合 GovernanceCoreEntry 類型定義', () => {
      const testEntry: GovernanceCoreEntry = {
        id: 'test-capability',
        ability: '測試能力',
        modules: 'test.ts',
        layer: '全域',
        inject: '自動注入',
        closure: true,
        replenishCore: true,
        version: 'v1',
        mode: 'strict',
        portability: ['kubernetes'],
        audit: { eventCode: 'GOV_TEST' },
      };
      expect(testEntry.id).toBe('test-capability');
      expect(testEntry.portability).toHaveLength(1);
    });
  });
});
