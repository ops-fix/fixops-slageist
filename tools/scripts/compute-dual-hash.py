#!/usr/bin/env python3
"""
Dual Hash Computation Tool
Computes SHA3-512 (authoritative) and BLAKE3 (fast verification) hashes for all files.
Output: digest-index.json
"""

import os
import sys
import json
import hashlib
from pathlib import Path
from typing import List, Dict, Any

try:
    import blake3
except ImportError:
    print("Installing blake3...")
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "blake3", "-q"])
    import blake3


def compute_sha3_512(file_path: Path) -> str:
    """
    Compute SHA3-512 of raw file bytes (no re-encoding, no EOL normalization).
    
    This function computes the hash of the file's raw binary content as-is,
    without any text normalization or encoding changes.
    
    Args:
        file_path: Path to the file
        
    Returns:
        Hexadecimal SHA3-512 hash string
    """
    sha3 = hashlib.sha3_512()
    try:
        with open(file_path, 'rb') as f:
            # Read in chunks for large files
            while chunk := f.read(8192):
                sha3.update(chunk)
        return sha3.hexdigest()
    except Exception as e:
        print(f"Error computing SHA3-512 for {file_path}: {e}", file=sys.stderr)
        return ""


def compute_blake3(file_path: Path) -> str:
    """Compute BLAKE3 hash of a file."""
    hasher = blake3.blake3()
    try:
        with open(file_path, 'rb') as f:
            while chunk := f.read(8192):
                hasher.update(chunk)
        return hasher.hexdigest()
    except Exception as e:
        print(f"Error computing BLAKE3 for {file_path}: {e}", file=sys.stderr)
        return ""


def should_exclude(file_path: Path, repo_root: Path) -> bool:
    """Check if file should be excluded from hashing."""
    exclude_patterns = [
        '.git/', 'node_modules/', '.next/', 'dist/', 'build/',
        '.cache/', 'coverage/', '.turbo/', 'artifacts/',
        '__pycache__/', '.pytest_cache/', '.venv/', 'venv/',
        '.DS_Store', '*.pyc', '*.pyo', '*.pyd', '.tsbuildinfo',
        'pnpm-lock.yaml', 'package-lock.json', 'yarn.lock'
    ]
    
    rel_path = str(file_path.relative_to(repo_root))
    
    for pattern in exclude_patterns:
        if pattern.endswith('/'):
            if f"/{pattern}" in f"/{rel_path}/" or rel_path.startswith(pattern):
                return True
        elif pattern.startswith('*.'):
            if rel_path.endswith(pattern[1:]):
                return True
        elif pattern in rel_path:
            return True
    
    return False


def collect_files(repo_root: Path) -> List[Path]:
    """Collect all files to hash, excluding build artifacts and dependencies."""
    files = []
    for file_path in repo_root.rglob('*'):
        if file_path.is_file() and not should_exclude(file_path, repo_root):
            files.append(file_path)
    return sorted(files)


def compute_digest_index(repo_root: Path, output_file: Path) -> Dict[str, Any]:
    """Compute digest index for all files in repository."""
    print("Computing dual hashes (SHA3-512 + BLAKE3)...")
    
    files = collect_files(repo_root)
    digest_index = []
    
    total = len(files)
    for idx, file_path in enumerate(files, 1):
        if idx % 100 == 0 or idx == total:
            print(f"Progress: {idx}/{total} files processed", end='\r')
        
        rel_path = str(file_path.relative_to(repo_root))
        size = file_path.stat().st_size
        
        sha3_hash = compute_sha3_512(file_path)
        blake3_hash = compute_blake3(file_path)
        
        if sha3_hash and blake3_hash:
            digest_index.append({
                "path": rel_path,
                "sha3_512": sha3_hash,
                "blake3": blake3_hash,
                "size": size
            })
    
    print(f"\nProcessed {len(digest_index)} files")
    
    # Create output structure
    output_data = {
        "version": "1.0.0",
        "algorithm": {
            "primary": "SHA3-512",
            "secondary": "BLAKE3"
        },
        "total_files": len(digest_index),
        "digests": digest_index
    }
    
    # Write to output file
    output_file.parent.mkdir(parents=True, exist_ok=True)
    with open(output_file, 'w') as f:
        json.dump(output_data, f, indent=2)
    
    print(f"Digest index written to: {output_file}")
    return output_data


def verify_digest_index(repo_root: Path, digest_file: Path) -> bool:
    """Verify existing digest index against current files."""
    print("Verifying digest index...")
    
    if not digest_file.exists():
        print(f"Error: Digest file not found: {digest_file}", file=sys.stderr)
        return False
    
    with open(digest_file, 'r') as f:
        digest_data = json.load(f)
    
    mismatches = []
    missing = []
    
    for entry in digest_data.get('digests', []):
        file_path = repo_root / entry['path']
        
        if not file_path.exists():
            missing.append(entry['path'])
            continue
        
        current_sha3 = compute_sha3_512(file_path)
        current_blake3 = compute_blake3(file_path)
        
        if current_sha3 != entry['sha3_512'] or current_blake3 != entry['blake3']:
            mismatches.append({
                'path': entry['path'],
                'expected_sha3': entry['sha3_512'],
                'actual_sha3': current_sha3,
                'expected_blake3': entry['blake3'],
                'actual_blake3': current_blake3
            })
    
    if missing:
        print(f"\nMissing files: {len(missing)}")
        for path in missing[:10]:
            print(f"  - {path}")
    
    if mismatches:
        print(f"\nHash mismatches: {len(mismatches)}")
        for mismatch in mismatches[:10]:
            print(f"  - {mismatch['path']}")
    
    if not missing and not mismatches:
        print("✓ All hashes verified successfully")
        return True
    
    return False


def main():
    """Main entry point."""
    import argparse
    
    parser = argparse.ArgumentParser(description='Compute dual hashes for repository files')
    parser.add_argument('--repo-root', default='.', help='Repository root directory')
    parser.add_argument('--output', default='artifacts/digest-index.json', help='Output file path')
    parser.add_argument('--verify', action='store_true', help='Verify existing digest index')
    parser.add_argument('--self-check', action='store_true', help='Run self-check to verify tool functionality')
    
    args = parser.parse_args()
    
    repo_root = Path(args.repo_root).resolve()
    output_file = Path(args.output)
    
    if not output_file.is_absolute():
        output_file = repo_root / output_file
    
    if args.self_check:
        # Simple self-check: verify blake3 is available
        try:
            import blake3
            print("✓ blake3 module available")
            print("✓ SHA3-512 from hashlib available")
            print("✓ Self-check passed")
            sys.exit(0)
        except ImportError as e:
            print(f"✗ Self-check failed: {e}", file=sys.stderr)
            sys.exit(1)
    elif args.verify:
        success = verify_digest_index(repo_root, output_file)
        sys.exit(0 if success else 1)
    else:
        compute_digest_index(repo_root, output_file)
        sys.exit(0)


if __name__ == '__main__':
    main()
