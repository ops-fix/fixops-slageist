#!/usr/bin/env python3
import json, sys, hashlib, os

def load(path):
    """Load JSON file with error handling."""
    try:
        if not os.path.exists(path):
            print(f"ERROR: File not found: {path}", file=sys.stderr)
            print(f"Please ensure the file exists at the specified path.", file=sys.stderr)
            sys.exit(1)
        
        if not os.access(path, os.R_OK):
            print(f"ERROR: Permission denied reading file: {path}", file=sys.stderr)
            sys.exit(1)
            
        with open(path,'r',encoding='utf-8') as f: 
            return json.load(f)
    except json.JSONDecodeError as e:
        print(f"ERROR: Invalid JSON in file: {path}", file=sys.stderr)
        print(f"JSON Error: {e}", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"ERROR: Failed to load file: {path}", file=sys.stderr)
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

def main():
    try:
        base = sys.argv[1]
        current = sys.argv[2]
        b = load(base)
        c = load(current)
        
        # Validate file structure
        if "files" not in b:
            print(f"ERROR: Base file missing 'files' key: {base}", file=sys.stderr)
            sys.exit(1)
        if "files" not in c:
            print(f"ERROR: Current file missing 'files' key: {current}", file=sys.stderr)
            sys.exit(1)
            
        bmap = {x["path"]: x["sha3_512"] for x in b["files"] if "path" in x and "sha3_512" in x}
        cmap = {x["path"]: x["sha3_512"] for x in c["files"] if "path" in x and "sha3_512" in x}
        added = sorted(set(cmap) - set(bmap))
        removed = sorted(set(bmap) - set(cmap))
        changed = sorted([p for p in set(cmap) & set(bmap) if cmap[p] != bmap[p]])
        report = {"added": added, "removed": removed, "changed": changed}
        print(json.dumps(report, ensure_ascii=False, indent=2))
        if changed or added or removed:
            sys.exit(2)
    except KeyError as e:
        print(f"ERROR: Missing required key in hashlock file: {e}", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"ERROR: Unexpected error during drift detection: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv)<3:
        print("usage: detect_drift.py base_hashlock.json current_hashlock.json", file=sys.stderr)
        sys.exit(1)
    main()