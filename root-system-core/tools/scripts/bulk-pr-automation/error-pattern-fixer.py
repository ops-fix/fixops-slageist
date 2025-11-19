#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
error-pattern-fixer.py
自動修復常見錯誤模式的工具 / Tool for automatically fixing common error patterns
"""

import argparse
import os
import re
import sys
from pathlib import Path
from typing import Dict, List, Tuple

# 錯誤模式定義 / Error pattern definitions
ERROR_PATTERNS = [
    {
        'name': 'console-statements',
        'description': '修復 console 語句 / Fix console statements',
        'pattern': r'^(\s*)(console\.(log|warn|error|info|debug).*?)$',
        'fix': lambda m: f'{m.group(1)}// eslint-disable-next-line no-console\n{m.group(1)}{m.group(2)}',
        'file_extensions': ['.js', '.jsx', '.ts', '.tsx']
    },
    {
        'name': 'unused-imports',
        'description': '標記未使用的導入 / Mark unused imports',
        'pattern': r'^(\s*)import\s+.*from\s+[\'"].*[\'"];?\s*$',
        'fix': lambda m: f'{m.group(0)}  // TODO: Check if this import is used',
        'file_extensions': ['.js', '.jsx', '.ts', '.tsx']
    },
    {
        'name': 'debugger-statements',
        'description': '移除 debugger 語句 / Remove debugger statements',
        'pattern': r'^\s*debugger;?\s*$',
        'fix': lambda m: '',
        'file_extensions': ['.js', '.jsx', '.ts', '.tsx']
    },
    {
        'name': 'test-only',
        'description': '移除 test.only 和 describe.only / Remove test.only and describe.only',
        'pattern': r'^(\s*)(describe|it|test)\.only\(',
        'fix': lambda m: f'{m.group(1)}{m.group(2)}(',
        'file_extensions': ['.js', '.jsx', '.ts', '.tsx', '.spec.js', '.test.js']
    }
]


class ErrorPatternFixer:
    """錯誤模式修復器類 / Error pattern fixer class"""
    
    def __init__(self, dry_run: bool = False, verbose: bool = False):
        self.dry_run = dry_run
        self.verbose = verbose
        self.stats = {
            'files_scanned': 0,
            'files_modified': 0,
            'patterns_fixed': 0,
            'errors': 0
        }
    
    def should_process_file(self, file_path: Path, pattern: Dict) -> bool:
        """判斷文件是否應該被處理 / Determine if file should be processed"""
        return any(str(file_path).endswith(ext) for ext in pattern['file_extensions'])
    
    def fix_file(self, file_path: Path) -> bool:
        """修復單個文件 / Fix a single file"""
        try:
            self.stats['files_scanned'] += 1
            
            # 讀取文件內容
            with open(file_path, 'r', encoding='utf-8') as f:
                original_content = f.read()
            
            modified_content = original_content
            file_modified = False
            
            # 應用所有適用的模式
            for pattern_def in ERROR_PATTERNS:
                if not self.should_process_file(file_path, pattern_def):
                    continue
                
                pattern = re.compile(pattern_def['pattern'], re.MULTILINE)
                matches = pattern.findall(modified_content)
                
                if matches:
                    if self.verbose:
                        print(f"  找到 {len(matches)} 個匹配: {pattern_def['name']}")
                    
                    modified_content = pattern.sub(pattern_def['fix'], modified_content)
                    file_modified = True
                    self.stats['patterns_fixed'] += len(matches)
            
            # 只有在非 dry-run 模式下才寫入文件
            if file_modified:
                if not self.dry_run:
                    with open(file_path, 'w', encoding='utf-8') as f:
                        f.write(modified_content)
                    print(f"✅ 已修復: {file_path}")
                else:
                    print(f"🔍 [DRY-RUN] 將修復: {file_path}")
                
                self.stats['files_modified'] += 1
                return True
            
            return False
            
        except Exception as e:
            print(f"❌ 處理文件失敗 {file_path}: {e}")
            self.stats['errors'] += 1
            return False
    
    def fix_repository(self, root_path: Path, exclude_dirs: List[str] = None) -> Dict:
        """修復整個儲存庫 / Fix entire repository"""
        if exclude_dirs is None:
            exclude_dirs = [
                'node_modules', 'dist', 'build', 'coverage', '.git',
                '__pycache__', '.pytest_cache', 'venv', 'env'
            ]
        
        print(f"🔍 掃描目錄: {root_path}")
        if self.dry_run:
            print("🔍 DRY-RUN 模式: 不會實際修改文件")
        
        # 遞歸查找所有 JavaScript/TypeScript 文件
        for file_path in root_path.rglob('*'):
            # 跳過目錄和排除的目錄
            if file_path.is_dir():
                continue
            
            # 檢查是否在排除目錄中
            if any(excluded in file_path.parts for excluded in exclude_dirs):
                continue
            
            # 檢查文件擴展名
            if any(str(file_path).endswith(ext) for pattern in ERROR_PATTERNS for ext in pattern['file_extensions']):
                self.fix_file(file_path)
        
        return self.stats
    
    def print_summary(self):
        """打印統計摘要 / Print statistics summary"""
        print("\n" + "="*50)
        print("📊 修復摘要 / Fix Summary")
        print("="*50)
        print(f"掃描文件數: {self.stats['files_scanned']}")
        print(f"修改文件數: {self.stats['files_modified']}")
        print(f"修復模式數: {self.stats['patterns_fixed']}")
        print(f"錯誤數: {self.stats['errors']}")
        print("="*50)
        
        if self.dry_run:
            print("\n🔍 這是 DRY-RUN 模式 - 沒有實際修改文件")


def parse_arguments():
    """解析命令行參數 / Parse command line arguments"""
    parser = argparse.ArgumentParser(
        description='自動修復常見的代碼錯誤模式 / Automatically fix common code error patterns',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog='''
示例 / Examples:
  # 修復當前目錄
  python error-pattern-fixer.py .
  
  # 使用 dry-run 模式預覽修復
  python error-pattern-fixer.py . --dry-run
  
  # 啟用詳細輸出
  python error-pattern-fixer.py . --verbose
        '''
    )
    
    parser.add_argument(
        'path',
        type=str,
        help='要掃描的目錄路徑 / Directory path to scan'
    )
    
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='模擬運行，不實際修改檔案 / Dry run, do not modify files'
    )
    
    parser.add_argument(
        '--verbose',
        action='store_true',
        help='顯示詳細輸出 / Show verbose output'
    )
    
    parser.add_argument(
        '--exclude',
        type=str,
        nargs='+',
        help='要排除的目錄列表 / List of directories to exclude'
    )
    
    return parser.parse_args()


def main():
    """主函數 / Main function"""
    args = parse_arguments()
    
    # 驗證路徑
    root_path = Path(args.path).resolve()
    if not root_path.exists():
        print(f"❌ 錯誤: 路徑不存在: {root_path}")
        sys.exit(1)
    
    if not root_path.is_dir():
        print(f"❌ 錯誤: 路徑不是目錄: {root_path}")
        sys.exit(1)
    
    # 創建修復器實例
    fixer = ErrorPatternFixer(dry_run=args.dry_run, verbose=args.verbose)
    
    # 執行修復
    try:
        stats = fixer.fix_repository(root_path, exclude_dirs=args.exclude)
        fixer.print_summary()
        
        # 使用正確的退出代碼語義：
        # - 0 表示成功（無論是否修改文件）
        # - 1 表示發生錯誤
        if stats['errors'] > 0:
            sys.exit(1)
        else:
            sys.exit(0)
            
    except KeyboardInterrupt:
        print("\n⚠️  操作被用戶中斷")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ 發生錯誤: {e}")
        sys.exit(1)


if __name__ == '__main__':
    main()
