#!/bin/bash
# Purpose: Ensure runtime-logs directories exist and create empty placeholder files if needed
# This prevents errors when uploading artifacts that may not have been created during runtime

set -e

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

# Default runtime logs directory
RUNTIME_LOGS_DIR="${RUNTIME_LOGS_DIR:-/home/runner/work/_temp/runtime-logs}"

# Create directory if it doesn't exist
if [ ! -d "$RUNTIME_LOGS_DIR" ]; then
    mkdir -p "$RUNTIME_LOGS_DIR" || {
        log_error "Failed to create runtime-logs directory: $RUNTIME_LOGS_DIR"
        exit 1
    }
    log_info "Created runtime-logs directory: $RUNTIME_LOGS_DIR"
else
    log_info "Runtime-logs directory already exists: $RUNTIME_LOGS_DIR"
fi

# Check if required files exist, create empty ones if they don't
FILES_TO_CHECK=(
    "blocked.jsonl"
    "blocked.md"
    "errors.log"
    "warnings.log"
)

for file in "${FILES_TO_CHECK[@]}"; do
    filepath="$RUNTIME_LOGS_DIR/$file"
    if [ ! -f "$filepath" ]; then
        touch "$filepath" || {
            log_warning "Could not create file: $filepath"
            continue
        }
        log_info "Created placeholder file: $filepath"
    else
        log_info "File already exists: $filepath"
    fi
done

# Verify directory permissions
if [ ! -w "$RUNTIME_LOGS_DIR" ]; then
    log_error "Runtime-logs directory is not writable: $RUNTIME_LOGS_DIR"
    exit 1
fi

log_info "Runtime-logs setup complete"
echo "Directory: $RUNTIME_LOGS_DIR"
echo "Files:"
ls -lh "$RUNTIME_LOGS_DIR"

exit 0
