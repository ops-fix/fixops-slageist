#!/usr/bin/env python3
"""
Update MAIN_KB.md with current KB file information
"""
import os
from datetime import datetime
from pathlib import Path

def find_all_kb_files():
    """Find all KB.md files in subdirectories"""
    kb_files = []
    for root, dirs, files in os.walk('.'):
        # Skip hidden directories and node_modules
        dirs[:] = [d for d in dirs if not d.startswith('.') and d != 'node_modules']
        
        if 'KB.md' in files:
            rel_path = os.path.relpath(root, '.')
            if rel_path != '.':
                kb_files.append(rel_path)
    
    return sorted(kb_files)

def categorize_directories(dirs):
    """Categorize directories by function"""
    categories = {
        '配置與開發環境': ['.devcontainer', '.github', '.vscode'],
        'AI與架構': ['ai-ml', 'architect', 'argocd-hooks'],
        '自動化與CI/CD': ['artifacts', 'automation-config', 'automation-data', 'ci', 'ci-cd', 'compliance', 'config'],
        '數據與部署': ['data', 'deaxiomized-workflows', 'deployment', 'docs'],
        '治理與策略': ['examples', 'gatekeeper', 'gitops', 'governance', 'kyverno', 'platform-governance', 'policies', 'registry'],
        '基礎設施': ['infra', 'infrastructure', 'intelligent-automation', 'manifests', 'namespaces'],
        '監控與可觀測性': ['metadata', 'monitoring', 'observability'],
        '平台與運維': ['operations', 'platform'],
        '安全與密鑰': ['scripts', 'secrets', 'security', 'supplychain'],
        '開發與測試': ['skills', 'src', 'templates', 'tests', 'tools']
    }
    
    categorized = {cat: [] for cat in categories}
    uncategorized = []
    
    for dir_path in dirs:
        dir_name = dir_path.split('/')[0]
        placed = False
        for cat, cat_dirs in categories.items():
            if dir_name in cat_dirs:
                categorized[cat].append(dir_path)
                placed = True
                break
        if not placed:
            uncategorized.append(dir_path)
    
    return categorized, uncategorized

def update_main_kb():
    """Update MAIN_KB.md with current KB file information"""
    print("📚 Scanning for KB files...")
    
    kb_dirs = find_all_kb_files()
    print(f"Found {len(kb_dirs)} directories with KB.md files")
    
    categorized, uncategorized = categorize_directories(kb_dirs)
    
    # Count KBs per category
    category_counts = {cat: len(dirs) for cat, dirs in categorized.items() if dirs}
    
    # Generate content
    timestamp = datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')
    date_only = datetime.utcnow().strftime('%Y-%m-%d')
    
    content = f"""# 主知識庫管理文檔 (Main Knowledge Base)

## 📋 文檔概述

**項目名稱**: ArchitectSparkPrototypeDev  
**KB版本**: 2.0.0  
**更新時間**: {timestamp} UTC  
**維護團隊**: Platform Governance Team  
**總KB數量**: {len(kb_dirs)}個子目錄KB + 1個主KB  

---

## 🎯 知識庫體系架構

本項目採用**分布式知識庫管理模式**，每個子目錄維護獨立的KB.md文檔，由本主KB文檔統一索引和管理。

### 知識庫層次結構

```
MAIN_KB.md (本文檔)
"""
    
    # Add categorized structure
    for category, dirs in categorized.items():
        if dirs:
            content += f"├── {category} ({len(dirs)}個KB)\n"
            for i, dir_path in enumerate(sorted(dirs)):
                prefix = "└──" if i == len(dirs) - 1 else "├──"
                content += f"│   {prefix} {dir_path}/KB.md\n"
            content += "│\n"
    
    if uncategorized:
        content += f"└── 其他 ({len(uncategorized)}個KB)\n"
        for dir_path in sorted(uncategorized):
            content += f"    └── {dir_path}/KB.md\n"
    
    content += "```\n\n---\n\n"
    
    # Add statistics
    content += f"""## 📊 知識庫統計

### 總體統計

| 指標 | 數量 | 說明 |
|------|------|------|
| **總KB數** | {len(kb_dirs)} | 所有子目錄KB文件 |
| **知識庫分類** | {len(category_counts)} | 主要功能分類 |
| **最後更新** | {date_only} | 自動更新時間 |

### 分類統計

| 分類 | KB數量 |
|------|--------|
"""
    
    for category, count in category_counts.items():
        content += f"| {category} | {count} |\n"
    
    content += f"""
---

## 📂 詳細目錄清單

### 按分類索引

"""
    
    # Add detailed listing by category
    for category, dirs in categorized.items():
        if dirs:
            content += f"#### {category}\n\n"
            for dir_path in sorted(dirs):
                content += f"- [`{dir_path}/KB.md`]({dir_path}/KB.md)\n"
            content += "\n"
    
    if uncategorized:
        content += "#### 其他目錄\n\n"
        for dir_path in sorted(uncategorized):
            content += f"- [`{dir_path}/KB.md`]({dir_path}/KB.md)\n"
        content += "\n"
    
    content += f"""---

## 🔄 自動化維護

此文件由 **Auto KB Updater** 自動維護。

### 更新機制
- 監控所有目錄的文件變化
- 自動更新子目錄KB文件
- 自動更新主KB索引
- 零人工干預

### 更新頻率
- 代碼推送時自動觸發
- PR合併時自動更新
- 定期掃描並更新

---

## 📝 使用指南

### 查找KB文件
1. 在上方分類索引中找到對應的功能分類
2. 點擊鏈接直接訪問子目錄KB文件
3. 每個KB文件包含該目錄的詳細信息

### 貢獻指南
- 子目錄KB文件會自動更新，請勿手動修改自動生成部分
- 可以在KB文件的"自定義內容"部分添加補充說明
- 主KB文件完全自動生成，無需手動編輯

---

## 🔗 相關資源

- [項目README](README.md)
- [架構文檔](ARCHITECTURE.md)
- [貢獻指南](CONTRIBUTING.md)
- [安全政策](SECURITY.md)

---

*最後更新: {timestamp} UTC*  
*由 Auto KB Updater 自動生成*  
*版本: 2.0.0*
"""
    
    # Write MAIN_KB.md
    try:
        with open('MAIN_KB.md', 'w', encoding='utf-8') as f:
            f.write(content)
        print("✅ MAIN_KB.md updated successfully")
        return True
    except Exception as e:
        print(f"❌ Failed to update MAIN_KB.md: {e}")
        return False

if __name__ == "__main__":
    update_main_kb()
