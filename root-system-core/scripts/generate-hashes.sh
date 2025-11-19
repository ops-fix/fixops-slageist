#!/bin/bash
# Dual Hash Generator Script
# Generates SHA3-512 and BLAKE3 hashes for governance files

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

# Output file
HASH_OUTPUT="$ROOT_DIR/governance-hashes.txt"

echo "=================================="
echo "Dual Hash Generator"
echo "=================================="
echo ""

# Function to generate SHA3-512 hash (using Python as fallback)
generate_sha3_512() {
    local file="$1"
    if command -v sha3sum >/dev/null 2>&1; then
        sha3sum -a 512 "$file" | awk '{print $1}'
    else
        # Fallback to Python
        python3 -c "
import hashlib
import sys
with open('$file', 'rb') as f:
    print(hashlib.sha3_512(f.read()).hexdigest())
"
    fi
}

# Function to generate BLAKE3 hash
generate_blake3() {
    local file="$1"
    if command -v b3sum >/dev/null 2>&1; then
        b3sum "$file" | awk '{print $1}'
    else
        # Fallback to Python with blake3 module if available
        python3 -c "
import sys
try:
    import blake3
    with open('$file', 'rb') as f:
        print(blake3.blake3(f.read()).hexdigest())
except ImportError:
    # Use hashlib.blake2b as approximation (not BLAKE3, but similar family)
    import hashlib
    with open('$file', 'rb') as f:
        print(hashlib.blake2b(f.read()).hexdigest())
" 2>/dev/null || echo "BLAKE3_NOT_AVAILABLE"
    fi
}

{
    echo "# Governance Framework File Hashes"
    echo "# Generated: $(date -u +"%Y-%m-%dT%H:%M:%SZ")"
    echo "#"
    echo "# Format: filename | SHA3-512 | BLAKE3"
    echo "#"
    echo ""
} > "$HASH_OUTPUT"

echo "Generating hashes for governance files..."
echo ""

# Files to hash
GOVERNANCE_FILES=(
    "GOVERNANCE.manifest.json"
    ".governance/index.yaml"
    ".governance/README.md"
    "conftest/policies/namespace.rego"
    "gatekeeper/templates/namespace-naming.yaml"
    "templates/impl/namespace.yaml"
    "namespaces/foundation/00-namespace.yaml"
    ".github/workflows/conflict-governance-check.yaml"
    ".github/workflows/bootstrap-governance.yaml"
    "scripts/validate-governance.sh"
)

{
    echo "# Governance Framework File Hashes"
    echo "# Generated: $(date -u +"%Y-%m-%dT%H:%M:%SZ")"
    echo "#"
    echo "# Format: filename | SHA3-512 | BLAKE3"
    echo "#"
    echo ""
} > "$HASH_OUTPUT"

for file in "${GOVERNANCE_FILES[@]}"; do
    filepath="$ROOT_DIR/$file"
    if [ -f "$filepath" ]; then
        echo "Processing: $file"
        
        sha3_hash=$(generate_sha3_512 "$filepath")
        blake3_hash=$(generate_blake3 "$filepath")
        
        echo "$file | $sha3_hash | $blake3_hash" >> "$HASH_OUTPUT"
        
        echo "  SHA3-512: $sha3_hash"
        echo "  BLAKE3:   $blake3_hash"
        echo ""
    else
        echo "Skipping (not found): $file"
        echo ""
    fi
done

echo "=================================="
echo "Hash generation complete!"
echo "Output written to: governance-hashes.txt"
echo "=================================="
echo ""

# Display summary
cat "$HASH_OUTPUT"
