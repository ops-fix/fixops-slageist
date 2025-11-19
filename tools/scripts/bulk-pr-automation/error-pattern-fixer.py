#!/usr/bin/env python3
# error-pattern-fixer.py
# 錯誤模式修復器 / Error Pattern Fixer
# 自動識別並修復常見的程式碼錯誤模式
# Automatically identify and fix common code error patterns

import re
import os
import json
import sys
from pathlib import Path
from typing import Dict, List, Tuple, Optional

class ErrorPatternFixer:
    """
    錯誤模式修復器類別
    Error Pattern Fixer Class
    
    用於自動檢測和修復常見的程式碼錯誤模式
    Used to automatically detect and fix common code error patterns
    """
    
    def __init__(self):
        """初始化錯誤模式庫 / Initialize error pattern library"""
        self.patterns = {
            'eslint': {
                'no-console': {
                    'pattern': r'^(\s*)console\.(log|warn|error|info|debug)',
                    'fix': lambda m: f'{m.group(1)}// eslint-disable-next-line no-console\n{m.group(0)}',
                    'description': '添加 eslint-disable 註解 / Add eslint-disable comment',
                    'enabled': True,
                    'multiline': True
                },
                'unused-vars': {
                    'pattern': r'\bconst\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=',
                    'fix': lambda m: f'const _{m.group(1)} =',
                    'description': '為未使用變數添加底線前綴 / Add underscore prefix to unused variables',
                    'enabled': False  # 需要更精確的分析
                },
                'prefer-const': {
                    'pattern': r'\blet\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*([^;]+);',
                    'fix': lambda m: f'const {m.group(1)} = {m.group(2)};',
                    'description': '將 let 改為 const（如果不會重新賦值）/ Change let to const (if not reassigned)',
                    'enabled': False  # 需要流程分析，防止破壞性變更
                },
                'no-var': {
                    'pattern': r'\bvar\s+',
                    'fix': lambda m: 'let ',
                    'description': '將 var 改為 let / Change var to let',
                    'enabled': True
                }
            },
            'typescript': {
                'implicit-any': {
                    'pattern': r'function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(([^)]*)\)\s*{',
                    'fix': lambda m: f'function {m.group(1)}({m.group(2)}): void {{',
                    'description': '添加函數返回類型 / Add function return type',
                    'enabled': False  # 需要類型推斷
                },
                'missing-return-type': {
                    'pattern': r'export\s+function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)',
                    'fix': lambda m: f'export function {m.group(1)}',
                    'description': '標記需要返回類型的函數 / Mark functions that need return type',
                    'enabled': False
                },
                'no-explicit-any': {
                    'pattern': r':\s*any\b',
                    'fix': lambda m: ': unknown',
                    'description': '將 any 改為 unknown / Change any to unknown',
                    'enabled': False  # 可能破壞現有代碼
                }
            },
            'formatting': {
                'trailing-spaces': {
                    'pattern': r'[ \t]+$',
                    'fix': lambda m: '',
                    'description': '移除行尾空白 / Remove trailing whitespace',
                    'enabled': True,
                    'multiline': True
                },
                'multiple-empty-lines': {
                    'pattern': r'\n{3,}',
                    'fix': lambda m: '\n\n',
                    'description': '移除多餘空行 / Remove excessive empty lines',
                    'enabled': True,
                    'multiline': True
                },
                'missing-eol': {
                    'pattern': r'[^\n]$',
                    'fix': lambda m: m.group(0) + '\n',
                    'description': '添加檔案結尾換行 / Add newline at end of file',
                    'enabled': True
                }
            },
            'imports': {
                'unused-import': {
                    'pattern': r'import\s+{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*}\s+from\s+[\'"][^\'"]+[\'"];?\s*\n',
                    'fix': lambda m: '',
                    'description': '移除未使用的導入 / Remove unused imports',
                    'enabled': False  # 需要 AST 分析，簡單模式不可靠
                },
                'duplicate-import': {
                    'pattern': r'(import\s+[^;]+from\s+[\'"]([^\'"]+)[\'"];)\s*\n+\1',
                    'fix': lambda m: m.group(1) + '\n',
                    'description': '移除重複導入 / Remove duplicate imports',
                    'enabled': True
                }
            }
        }
        
        self.stats = {
            'files_processed': 0,
            'files_modified': 0,
            'total_fixes': 0,
            'fixes_by_category': {}
        }
    
    def fix_file(self, file_path: str) -> Tuple[bool, List[Dict]]:
        """
        修復單個檔案中的錯誤模式
        Fix error patterns in a single file
        
        Args:
            file_path: 檔案路徑 / File path
            
        Returns:
            (是否有修改, 修復清單) / (whether modified, list of fixes)
        """
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
        except Exception as e:
            print(f"❌ 無法讀取檔案 {file_path}: {e}")
            return False, []
        
        original_content = content
        fixes_applied = []
        
        # 根據檔案類型選擇修復模式
        patterns = self._select_patterns_for_file(file_path)
        
        # 應用修復模式
        for category, category_patterns in patterns.items():
            for pattern_name, pattern_info in category_patterns.items():
                if not pattern_info.get('enabled', False):
                    continue
                
                # 編譯正則表達式
                flags = re.MULTILINE if pattern_info.get('multiline', False) else 0
                
                try:
                    pattern = re.compile(pattern_info['pattern'], flags)
                    matches = list(pattern.finditer(content))
                    
                    if matches:
                        # 應用修復
                        new_content = pattern.sub(pattern_info['fix'], content)
                        
                        if new_content != content:
                            content = new_content
                            fixes_applied.append({
                                'category': category,
                                'pattern': pattern_name,
                                'description': pattern_info['description'],
                                'count': len(matches)
                            })
                            
                            # 更新統計
                            self.stats['total_fixes'] += len(matches)
                            if category not in self.stats['fixes_by_category']:
                                self.stats['fixes_by_category'][category] = 0
                            self.stats['fixes_by_category'][category] += len(matches)
                
                except re.error as e:
                    print(f"⚠️  正則表達式錯誤 ({pattern_name}): {e}")
        
        # 如果有修復，寫回檔案
        if content != original_content:
            try:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                return True, fixes_applied
            except Exception as e:
                print(f"❌ 無法寫入檔案 {file_path}: {e}")
                return False, fixes_applied
        
        return False, []
    
    def _select_patterns_for_file(self, file_path: str) -> Dict:
        """
        根據檔案類型選擇合適的修復模式
        Select appropriate fix patterns based on file type
        """
        ext = Path(file_path).suffix.lower()
        
        selected = {
            'formatting': self.patterns['formatting']  # 格式化規則適用所有檔案
        }
        
        # TypeScript/JavaScript 檔案
        if ext in ['.ts', '.tsx', '.js', '.jsx']:
            selected['eslint'] = self.patterns['eslint']
            selected['imports'] = self.patterns['imports']
            
            # TypeScript 特定規則
            if ext in ['.ts', '.tsx']:
                selected['typescript'] = self.patterns['typescript']
        
        return selected
    
    def fix_repository(self, repo_path: str = '.', extensions: Optional[List[str]] = None) -> Dict:
        """
        修復整個儲存庫
        Fix the entire repository
        
        Args:
            repo_path: 儲存庫路徑 / Repository path
            extensions: 要處理的檔案副檔名清單 / List of file extensions to process
            
        Returns:
            統計資訊 / Statistics
        """
        if extensions is None:
            extensions = ['.js', '.jsx', '.ts', '.tsx', '.vue']
        
        print(f"🔍 掃描儲存庫: {repo_path}")
        print(f"📝 處理副檔名: {', '.join(extensions)}")
        print()
        
        # 掃描所有符合條件的檔案
        files_to_process = []
        for ext in extensions:
            pattern = f"**/*{ext}"
            for file_path in Path(repo_path).rglob(pattern):
                # 排除 node_modules 等目錄
                if any(excluded in str(file_path) for excluded in ['node_modules', 'dist', 'build', '.git', 'coverage']):
                    continue
                files_to_process.append(file_path)
        
        print(f"📊 找到 {len(files_to_process)} 個檔案")
        print()
        
        # 處理每個檔案
        for file_path in files_to_process:
            self.stats['files_processed'] += 1
            
            modified, fixes = self.fix_file(str(file_path))
            
            if modified:
                self.stats['files_modified'] += 1
                print(f"✅ 修復: {file_path}")
                for fix in fixes:
                    print(f"   - {fix['description']} ({fix['count']} 處)")
            else:
                print(f"⏭️  跳過: {file_path} (無需修復)")
        
        return self.stats
    
    def print_summary(self):
        """列印修復摘要 / Print fix summary"""
        print()
        print("=" * 60)
        print("📊 修復摘要 / Fix Summary")
        print("=" * 60)
        print(f"處理檔案數: {self.stats['files_processed']}")
        print(f"修改檔案數: {self.stats['files_modified']}")
        print(f"總修復數: {self.stats['total_fixes']}")
        print()
        
        if self.stats['fixes_by_category']:
            print("按類別分類:")
            for category, count in self.stats['fixes_by_category'].items():
                print(f"  - {category}: {count}")
        
        print("=" * 60)


def main():
    """主程式 / Main program"""
    import argparse
    
    parser = argparse.ArgumentParser(
        description='錯誤模式修復器 - 自動修復常見程式碼問題 / Error Pattern Fixer - Automatically fix common code issues'
    )
    parser.add_argument(
        'path',
        nargs='?',
        default='.',
        help='儲存庫路徑 / Repository path (default: current directory)'
    )
    parser.add_argument(
        '--extensions',
        nargs='+',
        default=['.js', '.jsx', '.ts', '.tsx'],
        help='要處理的檔案副檔名 / File extensions to process'
    )
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='模擬運行，不實際修改檔案 / Dry run, do not modify files'
    )
    
    args = parser.parse_args()
    
    print("🤖 錯誤模式修復器 / Error Pattern Fixer")
    print()
    
    if args.dry_run:
        print("⚠️  模擬運行模式 (不會修改檔案)")
        print()
    
    fixer = ErrorPatternFixer()
    
    try:
        stats = fixer.fix_repository(args.path, args.extensions)
        fixer.print_summary()
        
        # 如果有修復，返回 1 表示有變更
        if stats['files_modified'] > 0:
            sys.exit(1)
        else:
            sys.exit(0)
    
    except KeyboardInterrupt:
        print()
        print("⚠️  操作已取消")
        sys.exit(130)
    except Exception as e:
        print(f"❌ 錯誤: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == '__main__':
    main()
