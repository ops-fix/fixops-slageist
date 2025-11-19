#!/usr/bin/env python3
"""
PR Classifier - PR 分類工具 / PR Classification Tool

用於智能分類 PR，識別可自動修復、需要審查、有衝突等狀態
Intelligently classifies PRs to identify auto-fixable, needs-review, has-conflicts, and other states.

This tool automatically categorizes open Pull Requests into four categories:
- auto_fixable: PRs with lint/format issues that can be automatically fixed
- needs_review: PRs requiring manual review
- has_conflicts: PRs with merge conflicts
- ready_to_merge: PRs that are ready to be merged
"""

import json
import subprocess
import sys
import os
from typing import List, Dict, Optional


class PRClassifier:
    """PR 分類器 / PR Classifier"""
    
    def __init__(self):
        """初始化分類器 / Initialize the classifier"""
        self.categories = {
            'auto_fixable': [],
            'needs_review': [],
            'has_conflicts': [],
            'ready_to_merge': []
        }
        
        # 可自動修復的檢查類型關鍵字 (可通過環境變數配置)
        # Auto-fixable check type keywords (configurable via environment variable)
        default_keywords = 'lint,format,prettier,eslint,style,whitespace,indentation'
        keywords_env = os.environ.get('PR_AUTO_FIX_KEYWORDS', default_keywords)
        self.auto_fixable_keywords = [k.strip() for k in keywords_env.split(',')]
    
    def get_all_prs(self) -> List[Dict]:
        """
        獲取所有開放的 PR / Get all open PRs
        
        Returns:
            PR 列表 / List of PRs
        """
        try:
            result = subprocess.run([
                'gh', 'pr', 'list', '--state', 'open',
                '--json', 'number,title,headRefName,statusCheckRollup,mergeable',
                '--limit', '100'
            ], capture_output=True, text=True, check=True)
            
            prs = json.loads(result.stdout)
            print(f"✅ 成功獲取 {len(prs)} 個 PR")
            return prs
            
        except subprocess.CalledProcessError as e:
            print(f"❌ 獲取 PR 失敗: {e.stderr}")
            return []
        except json.JSONDecodeError as e:
            print(f"❌ 解析 PR 數據失敗: {e}")
            return []
    
    def classify_pr(self, pr: Dict) -> str:
        """
        分類單個 PR / Classify a single PR
        
        Args:
            pr: PR 數據 / PR data
            
        Returns:
            分類結果 / Classification result (auto_fixable, needs_review, has_conflicts, ready_to_merge)
        """
        # 檢查是否有衝突
        if pr.get('mergeable') == 'CONFLICTING':
            return 'has_conflicts'
        
        # 獲取檢查結果
        status_checks = pr.get('statusCheckRollup', [])
        
        # 如果沒有檢查結果，需要審查
        if not status_checks:
            return 'needs_review'
        
        # 找出失敗的檢查
        failed_checks = [
            check for check in status_checks
            if check.get('state') == 'FAILURE' or check.get('conclusion') == 'FAILURE'
        ]
        
        # 如果沒有失敗的檢查，準備合併
        if not failed_checks:
            return 'ready_to_merge'
        
        # 檢查是否為可自動修復的錯誤
        for check in failed_checks:
            check_name = check.get('name', '').lower()
            if any(keyword in check_name for keyword in self.auto_fixable_keywords):
                return 'auto_fixable'
        
        # 其他情況需要審查
        return 'needs_review'
    
    def process_prs(self) -> Dict[str, List[Dict]]:
        """
        處理所有 PR 並分類 / Process and classify all PRs
        
        Returns:
            分類結果字典 / Dictionary of classification results
        """
        prs = self.get_all_prs()
        
        if not prs:
            print("⚠️  沒有找到 PR 或獲取失敗")
            return self.categories
        
        # 分類每個 PR
        for pr in prs:
            category = self.classify_pr(pr)
            self.categories[category].append(pr)
        
        return self.categories
    
    def print_summary(self):
        """打印分類摘要 / Print classification summary"""
        print("\n" + "=" * 60)
        print("📊 PR 分類摘要")
        print("=" * 60)
        
        total = sum(len(pr_list) for pr_list in self.categories.values())
        print(f"\n總共分析了 {total} 個 PR\n")
        
        # 打印各類別的 PR
        category_names = {
            'auto_fixable': '🛠️  可自動修復',
            'needs_review': '👀 需要審查',
            'has_conflicts': '⚠️  有衝突',
            'ready_to_merge': '✅ 準備合併'
        }
        
        for category, pr_list in self.categories.items():
            name = category_names.get(category, category)
            print(f"{name}: {len(pr_list)} 個 PR")
            
            if pr_list:
                for pr in pr_list:
                    print(f"  - #{pr['number']}: {pr['title']}")
                print()
    
    def save_results(self, output_file: str = '/tmp/pr-analysis/pr-classification.json'):
        """
        保存分類結果到文件 / Save classification results to file
        
        Args:
            output_file: 輸出文件路徑 / Output file path
        """
        try:
            # 確保目錄存在
            os.makedirs(os.path.dirname(output_file), exist_ok=True)
            
            # 保存結果
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(self.categories, f, indent=2, ensure_ascii=False)
            
            print(f"✅ 分類結果已保存到: {output_file}")
            
        except Exception as e:
            print(f"❌ 保存結果失敗: {e}")
    
    def save_auto_fixable_list(self, output_file: str = '/tmp/pr-analysis/auto-fixable-prs.txt'):
        """
        保存可自動修復的 PR 列表 / Save list of auto-fixable PRs
        
        Args:
            output_file: 輸出文件路徑 / Output file path
        """
        try:
            os.makedirs(os.path.dirname(output_file), exist_ok=True)
            
            with open(output_file, 'w') as f:
                for pr in self.categories['auto_fixable']:
                    f.write(f"{pr['number']}\n")
            
            if self.categories['auto_fixable']:
                print(f"✅ 可自動修復的 PR 列表已保存到: {output_file}")
            
        except Exception as e:
            print(f"❌ 保存可自動修復列表失敗: {e}")


def main():
    """主函數"""
    print("🤖 PR 分類工具")
    print("-" * 60)
    
    # 檢查 gh CLI 是否可用
    try:
        subprocess.run(['gh', '--version'], capture_output=True, check=True)
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ 未找到 GitHub CLI (gh)，請先安裝")
        print("   訪問: https://cli.github.com/")
        sys.exit(1)
    
    # 創建分類器並處理
    classifier = PRClassifier()
    classifier.process_prs()
    
    # 打印摘要
    classifier.print_summary()
    
    # 保存結果
    classifier.save_results()
    classifier.save_auto_fixable_list()
    
    print("\n💡 提示:")
    print("  - 使用 bulk-auto-fix.sh 腳本批量修復可自動修復的 PR")
    print("  - 查看 /tmp/pr-analysis/ 目錄獲取詳細報告")


if __name__ == "__main__":
    main()
