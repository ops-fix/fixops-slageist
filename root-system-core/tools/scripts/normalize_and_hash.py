#!/usr/bin/env python3
import sys, os, json, hashlib
from pathlib import Path

def to_bytes(s): return s.encode('utf-8')

def sha3_512(data: bytes)->str:
    return hashlib.sha3_512(data).hexdigest()

try:
    import blake3
    def b3(data: bytes)->str: return blake3.blake3(data).hexdigest()
except Exception:
    def b3(data: bytes)->str: return hashlib.sha256(data).hexdigest()  # fallback

def canonicalize_text(s:str)->str:
    # 規範化：LF、去 BOM、去尾空白、確保結尾單一換行
    s = s.replace('\r\n','\n').replace('\r','\n')
    if s.startswith('\ufeff'): s = s[1:]
    lines = [ln.rstrip() for ln in s.split('\n')]
    return '\n'.join(lines).rstrip('\n') + '\n'

def is_text(p:Path)->bool:
    # 雙副檔名 .*.txt 一律視為 text
    return p.name.endswith('.txt')

def process_file(p:Path):
    """Process a single file with error handling."""
    try:
        if not p.exists():
            print(f"WARNING: File does not exist: {p}", file=sys.stderr)
            return None
        
        if not os.access(str(p), os.R_OK):
            print(f"WARNING: Permission denied for file: {p}", file=sys.stderr)
            return None
            
        content = p.read_text(encoding='utf-8', errors='ignore') if is_text(p) else None
        if content is None:
            with open(p,'rb') as f: data = f.read()
            return {
                "path": str(p),
                "type": "binary",
                "sha3_512": sha3_512(data),
                "blake3": b3(data)
            }
        canon = canonicalize_text(content)
        data = to_bytes(canon)
        return {
            "path": str(p),
            "type": "text",
            "size": len(data),
            "sha3_512": sha3_512(data),
            "blake3": b3(data)
        }
    except Exception as e:
        print(f"ERROR processing file {p}: {e}", file=sys.stderr)
        return None

def walk(root:str):
    """Walk directory tree with error handling."""
    out=[]
    try:
        if not os.path.exists(root):
            print(f"ERROR: Root directory does not exist: {root}", file=sys.stderr)
            sys.exit(1)
            
        if not os.path.isdir(root):
            print(f"ERROR: Path is not a directory: {root}", file=sys.stderr)
            sys.exit(1)
            
        if not os.access(root, os.R_OK | os.X_OK):
            print(f"ERROR: Permission denied for directory: {root}", file=sys.stderr)
            sys.exit(1)
            
        for dirpath,_,files in os.walk(root):
            for fn in sorted(files):
                p=Path(dirpath)/fn
                if '.git' in p.parts or p.name.endswith('.lock') or p.name.endswith('.sig'): 
                    continue
                result = process_file(p)
                if result is not None:
                    out.append(result)
    except Exception as e:
        print(f"ERROR: Failed to walk directory {root}: {e}", file=sys.stderr)
        sys.exit(1)
    return out

def main():
    try:
        root = sys.argv[1] if len(sys.argv)>1 else '.'
        files = walk(root)
        
        if not files:
            print(f"WARNING: No files found in {root}", file=sys.stderr)
        
        aggregate = sha3_512(to_bytes(json.dumps(files, sort_keys=True, ensure_ascii=False)))
        report = {
            "root": os.path.abspath(root),
            "files": files,
            "aggregate_sha3_512": aggregate
        }
        
        # Ensure output directory exists
        output_dir = Path('output')
        try:
            output_dir.mkdir(exist_ok=True, parents=True)
        except Exception as e:
            print(f"ERROR: Failed to create output directory: {e}", file=sys.stderr)
            sys.exit(1)
        
        # Write output file
        output_file = output_dir / 'hashlock.json'
        try:
            with open(output_file,'w',encoding='utf-8') as f:
                json.dump(report, f, ensure_ascii=False, indent=2)
            print(aggregate)
        except Exception as e:
            print(f"ERROR: Failed to write output file {output_file}: {e}", file=sys.stderr)
            sys.exit(1)
            
    except KeyboardInterrupt:
        print("\nOperation cancelled by user", file=sys.stderr)
        # Exit code 130 is conventional for SIGINT (Ctrl+C) on Unix-like systems
        sys.exit(130)
    except Exception as e:
        print(f"ERROR: Unexpected error: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()