#!/usr/bin/env python3
"""
Update KB.md files in subdirectories
"""
import os
import json
import sys
from datetime import datetime
from pathlib import Path

def count_files(directory):
    """Count files in directory"""
    try:
        return len([f for f in os.listdir(directory) if os.path.isfile(os.path.join(directory, f))])
    except (OSError, FileNotFoundError):
        return 0

def get_file_list(directory, limit=50):
    """Get list of files in directory"""
    try:
        files = []
        for item in os.listdir(directory):
            path = os.path.join(directory, item)
            if os.path.isfile(path):
                size = os.path.getsize(path)
                files.append(f"- `{item}` ({size} bytes)")
        return files[:limit]
    except (OSError, FileNotFoundError):
        return []

def get_subdirs(directory):
    """Get subdirectories"""
    try:
        return [d for d in os.listdir(directory) if os.path.isdir(os.path.join(directory, d)) and not d.startswith('.')]
    except (OSError, FileNotFoundError):
        return []

def update_kb_file(directory):
    """Update KB.md file for a directory"""
    kb_path = os.path.join(directory, "KB.md")
    dir_name = os.path.basename(directory) or os.path.basename(os.path.abspath(directory))
    
    print(f"📝 Updating {kb_path}...")
    
    # Get directory info
    file_count = count_files(directory)
    file_list = get_file_list(directory)
    subdirs = get_subdirs(directory)
    
    # Read existing KB if it exists
    custom_sections = ""
    if os.path.exists(kb_path):
        try:
            with open(kb_path, 'r', encoding='utf-8') as f:
                existing_content = f.read()
                # Extract custom sections
                markers = ["## 自定義內容", "## Custom Content"]
                for marker in markers:
                    if marker in existing_content:
                        parts = existing_content.split(marker, 1)
                        if len(parts) > 1:
                            custom_sections = f"{marker}\n{parts[1]}"
                            break
        except (IOError, UnicodeDecodeError) as e:
            print(f"Warning: Could not read existing KB file: {e}")
    
    # Generate KB content
    timestamp = datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')
    date_only = datetime.utcnow().strftime('%Y-%m-%d')
    
    file_list_text = '\n'.join(file_list) if file_list else '(無文件)'
    subdir_list_text = '\n'.join([f'- `{d}/`' for d in subdirs]) if subdirs else '(無子目錄)'
    
    content = f"""# {dir_name} - Knowledge Base

## 📋 目錄信息

**目錄名稱**: `{dir_name}`  
**更新時間**: {timestamp} UTC  
**文件數量**: {file_count}  
**自動生成**: Yes (Auto KB Updater)

---

## 📂 目錄結構

### 文件列表

{file_list_text}

### 子目錄

{subdir_list_text}

---

## 📊 統計信息

| 指標 | 值 |
|------|-----|
| 總文件數 | {file_count} |
| 子目錄數 | {len(subdirs)} |
| 最後更新 | {date_only} |

---

## 🔄 更新歷史

此文件由 **Auto KB Updater** 自動維護。

### 更新策略
- 當目錄中的文件發生變化時自動更新
- 保留自定義內容部分
- 自動統計文件和子目錄信息

---

## 📝 描述

此目錄是 ArchitectSparkPrototypeDev 項目的一部分。

{custom_sections}

---

*最後更新: {timestamp} UTC*  
*由 Auto KB Updater 自動生成*
"""
    
    # Write KB file
    try:
        with open(kb_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"✅ Updated: {kb_path}")
        return True
    except Exception as e:
        print(f"❌ Failed to update {kb_path}: {e}")
        return False

def main():
    if len(sys.argv) < 2:
        print("Usage: update_subdirectory_kb.py <directories_json>")
        sys.exit(1)
    
    dirs_json = sys.argv[1]
    dirs = json.loads(dirs_json)
    
    updated_count = 0
    for directory in dirs:
        # Remove leading ./
        directory = directory.lstrip('./')
        if update_kb_file(directory):
            updated_count += 1
    
    print(f"\n📊 Summary: Updated {updated_count} KB files")
    
    # Output for GitHub Actions
    with open(os.environ.get('GITHUB_OUTPUT', '/tmp/github_output'), 'a') as f:
        f.write(f"updated-count={updated_count}\n")

if __name__ == "__main__":
    main()
