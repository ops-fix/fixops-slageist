#!/bin/bash

################################################################################
# Backup Verification Automation Script
# 
# Purpose: Automated verification of backup integrity, availability, and recoverability
# Version: 1.0.0
# Usage: ./verify-backups.sh [--full|--quick|--critical-only]
################################################################################

set -euo pipefail

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKUP_BASE_DIR="${BACKUP_BASE_DIR:-/var/backups}"
LOG_DIR="${LOG_DIR:-/var/log/backup-verification}"
REPORT_DIR="${REPORT_DIR:-/tmp/backup-reports}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
LOG_FILE="${LOG_DIR}/verify-backups-${TIMESTAMP}.log"
REPORT_FILE="${REPORT_DIR}/backup-verification-${TIMESTAMP}.md"

# Backup targets
BACKUP_TARGETS=(
  "database:postgresql"
  "database:redis"
  "configs:system"
  "configs:application"
  "files:user-data"
  "files:logs"
)

# Verification levels
VERIFICATION_MODE="${1:---quick}"

# Statistics
TOTAL_BACKUPS=0
VERIFIED_BACKUPS=0
FAILED_BACKUPS=0
WARNING_BACKUPS=0

################################################################################
# Helper Functions
################################################################################

log() {
  local level=$1
  shift
  local message="$@"
  echo "[$(date +'%Y-%m-%d %H:%M:%S')] [$level] $message" | tee -a "$LOG_FILE"
}

print_header() {
  echo -e "${BLUE}════════════════════════════════════════════════════════${NC}"
  echo -e "${BLUE}  Backup Verification - $(date +'%Y-%m-%d %H:%M:%S')${NC}"
  echo -e "${BLUE}  Mode: $VERIFICATION_MODE${NC}"
  echo -e "${BLUE}════════════════════════════════════════════════════════${NC}"
}

print_status() {
  local status=$1
  local message=$2
  
  case $status in
    "OK")
      echo -e "${GREEN}✓${NC} $message"
      ;;
    "FAIL")
      echo -e "${RED}✗${NC} $message"
      ;;
    "WARN")
      echo -e "${YELLOW}⚠${NC} $message"
      ;;
    "INFO")
      echo -e "${BLUE}ℹ${NC} $message"
      ;;
  esac
}

################################################################################
# Backup Verification Functions
################################################################################

verify_backup_exists() {
  local backup_path=$1
  
  if [ -f "$backup_path" ] || [ -d "$backup_path" ]; then
    return 0
  else
    return 1
  fi
}

verify_backup_age() {
  local backup_path=$1
  local max_age_hours=${2:-24}
  
  if [ ! -e "$backup_path" ]; then
    return 1
  fi
  
  local file_age=$(($(date +%s) - $(stat -c %Y "$backup_path")))
  local max_age_seconds=$((max_age_hours * 3600))
  
  if [ $file_age -lt $max_age_seconds ]; then
    return 0
  else
    return 1
  fi
}

verify_backup_size() {
  local backup_path=$1
  local min_size_mb=${2:-1}
  
  if [ ! -f "$backup_path" ]; then
    return 1
  fi
  
  local file_size=$(stat -c %s "$backup_path")
  local min_size_bytes=$((min_size_mb * 1024 * 1024))
  
  if [ $file_size -gt $min_size_bytes ]; then
    return 0
  else
    return 1
  fi
}

verify_backup_checksum() {
  local backup_path=$1
  local checksum_file="${backup_path}.sha256"
  
  if [ ! -f "$checksum_file" ]; then
    log "WARN" "Checksum file not found: $checksum_file"
    return 1
  fi
  
  local stored_checksum=$(cat "$checksum_file")
  local calculated_checksum=$(sha256sum "$backup_path" | awk '{print $1}')
  
  if [ "$stored_checksum" = "$calculated_checksum" ]; then
    return 0
  else
    log "ERROR" "Checksum mismatch for $backup_path"
    return 1
  fi
}

verify_database_backup() {
  local backup_type=$1
  local backup_dir="${BACKUP_BASE_DIR}/${backup_type}"
  
  log "INFO" "Verifying $backup_type database backup..."
  ((TOTAL_BACKUPS++))
  
  # Find latest backup
  local latest_backup=$(find "$backup_dir" -name "*.sql.gz" -o -name "*.dump" 2>/dev/null | sort -r | head -n 1)
  
  if [ -z "$latest_backup" ]; then
    print_status "FAIL" "$backup_type: No backup found"
    ((FAILED_BACKUPS++))
    return 1
  fi
  
  # Check age (within 24 hours)
  if ! verify_backup_age "$latest_backup" 24; then
    print_status "WARN" "$backup_type: Backup older than 24 hours"
    ((WARNING_BACKUPS++))
  fi
  
  # Check size (minimum 1MB)
  if ! verify_backup_size "$latest_backup" 1; then
    print_status "FAIL" "$backup_type: Backup size too small (< 1MB)"
    ((FAILED_BACKUPS++))
    return 1
  fi
  
  # Verify checksum if available
  if [ -f "${latest_backup}.sha256" ]; then
    if verify_backup_checksum "$latest_backup"; then
      print_status "OK" "$backup_type: Checksum verified"
    else
      print_status "FAIL" "$backup_type: Checksum verification failed"
      ((FAILED_BACKUPS++))
      return 1
    fi
  fi
  
  # Full mode: Test restore to temporary location
  if [ "$VERIFICATION_MODE" = "--full" ]; then
    log "INFO" "Performing test restore for $backup_type..."
    # This would be implemented based on specific backup tool
    # For now, just verify file can be decompressed
    if gzip -t "$latest_backup" 2>/dev/null; then
      print_status "OK" "$backup_type: Test decompress successful"
    else
      print_status "FAIL" "$backup_type: Cannot decompress backup"
      ((FAILED_BACKUPS++))
      return 1
    fi
  fi
  
  print_status "OK" "$backup_type: Backup verified ($(basename $latest_backup))"
  ((VERIFIED_BACKUPS++))
  return 0
}

verify_config_backup() {
  local backup_type=$1
  local backup_dir="${BACKUP_BASE_DIR}/${backup_type}"
  
  log "INFO" "Verifying $backup_type configuration backup..."
  ((TOTAL_BACKUPS++))
  
  # Find latest backup
  local latest_backup=$(find "$backup_dir" -name "*.tar.gz" 2>/dev/null | sort -r | head -n 1)
  
  if [ -z "$latest_backup" ]; then
    print_status "FAIL" "$backup_type: No backup found"
    ((FAILED_BACKUPS++))
    return 1
  fi
  
  # Check age (within 7 days for configs)
  if ! verify_backup_age "$latest_backup" 168; then
    print_status "WARN" "$backup_type: Backup older than 7 days"
    ((WARNING_BACKUPS++))
  fi
  
  # Verify archive integrity
  if tar -tzf "$latest_backup" >/dev/null 2>&1; then
    print_status "OK" "$backup_type: Archive integrity verified"
    ((VERIFIED_BACKUPS++))
  else
    print_status "FAIL" "$backup_type: Archive corrupted"
    ((FAILED_BACKUPS++))
    return 1
  fi
  
  return 0
}

verify_file_backup() {
  local backup_type=$1
  local backup_dir="${BACKUP_BASE_DIR}/${backup_type}"
  
  log "INFO" "Verifying $backup_type file backup..."
  ((TOTAL_BACKUPS++))
  
  # Find latest backup
  local latest_backup=$(find "$backup_dir" -name "*.tar.gz" 2>/dev/null | sort -r | head -n 1)
  
  if [ -z "$latest_backup" ]; then
    print_status "FAIL" "$backup_type: No backup found"
    ((FAILED_BACKUPS++))
    return 1
  fi
  
  # Check age
  if ! verify_backup_age "$latest_backup" 24; then
    print_status "WARN" "$backup_type: Backup older than 24 hours"
    ((WARNING_BACKUPS++))
  fi
  
  # Verify archive
  if tar -tzf "$latest_backup" >/dev/null 2>&1; then
    print_status "OK" "$backup_type: Verified ($(basename $latest_backup))"
    ((VERIFIED_BACKUPS++))
  else
    print_status "FAIL" "$backup_type: Archive corrupted"
    ((FAILED_BACKUPS++))
    return 1
  fi
  
  return 0
}

################################################################################
# Reporting Functions
################################################################################

generate_report() {
  mkdir -p "$REPORT_DIR"
  
  cat > "$REPORT_FILE" <<EOF
# Backup Verification Report

**Generated**: $(date +'%Y-%m-%d %H:%M:%S')  
**Verification Mode**: $VERIFICATION_MODE  
**Status**: $(get_overall_status)

---

## Summary

| Metric | Count |
|--------|-------|
| Total Backups Checked | $TOTAL_BACKUPS |
| Verified Successfully | $VERIFIED_BACKUPS |
| Failed Verification | $FAILED_BACKUPS |
| Warnings | $WARNING_BACKUPS |

**Success Rate**: $(awk "BEGIN {printf \"%.1f\", ($VERIFIED_BACKUPS/$TOTAL_BACKUPS)*100}")%

---

## Verification Details

$(cat "$LOG_FILE" | grep -E "INFO|WARN|ERROR" | tail -n 50)

---

## Recommendations

$(generate_recommendations)

---

## Next Actions

- Review failed backups immediately
- Investigate warnings within 24 hours
- Schedule next verification: $(date -d '+1 day' +'%Y-%m-%d')

---

**Report Location**: $REPORT_FILE  
**Log Location**: $LOG_FILE
EOF

  log "INFO" "Report generated: $REPORT_FILE"
}

get_overall_status() {
  if [ $FAILED_BACKUPS -eq 0 ] && [ $WARNING_BACKUPS -eq 0 ]; then
    echo "✅ All Backups Verified"
  elif [ $FAILED_BACKUPS -eq 0 ]; then
    echo "⚠️ Verified with Warnings"
  else
    echo "❌ Verification Failed"
  fi
}

generate_recommendations() {
  if [ $FAILED_BACKUPS -gt 0 ]; then
    echo "- **CRITICAL**: $FAILED_BACKUPS backup(s) failed verification. Investigate immediately."
  fi
  
  if [ $WARNING_BACKUPS -gt 0 ]; then
    echo "- **WARNING**: $WARNING_BACKUPS backup(s) have issues. Review and address."
  fi
  
  if [ "$VERIFICATION_MODE" != "--full" ]; then
    echo "- Consider running full verification (--full) for comprehensive testing."
  fi
  
  echo "- Ensure automated backup jobs are running correctly."
  echo "- Verify backup retention policies are being enforced."
}

################################################################################
# Main Execution
################################################################################

main() {
  # Setup
  mkdir -p "$LOG_DIR" "$REPORT_DIR"
  
  print_header
  log "INFO" "Starting backup verification (mode: $VERIFICATION_MODE)"
  
  # Verify database backups
  echo ""
  echo "Database Backups:"
  echo "─────────────────"
  verify_database_backup "postgresql" || true
  verify_database_backup "redis" || true
  
  # Verify configuration backups
  echo ""
  echo "Configuration Backups:"
  echo "──────────────────────"
  verify_config_backup "system" || true
  verify_config_backup "application" || true
  
  # Verify file backups
  echo ""
  echo "File Backups:"
  echo "─────────────"
  verify_file_backup "user-data" || true
  
  if [ "$VERIFICATION_MODE" != "--critical-only" ]; then
    verify_file_backup "logs" || true
  fi
  
  # Summary
  echo ""
  echo -e "${BLUE}════════════════════════════════════════════════════════${NC}"
  echo "Summary:"
  echo "  Total Checked: $TOTAL_BACKUPS"
  echo -e "  Verified: ${GREEN}$VERIFIED_BACKUPS${NC}"
  echo -e "  Failed: ${RED}$FAILED_BACKUPS${NC}"
  echo -e "  Warnings: ${YELLOW}$WARNING_BACKUPS${NC}"
  echo -e "${BLUE}════════════════════════════════════════════════════════${NC}"
  
  # Generate report
  generate_report
  
  # Exit with appropriate code
  if [ $FAILED_BACKUPS -gt 0 ]; then
    log "ERROR" "Backup verification completed with failures"
    exit 1
  elif [ $WARNING_BACKUPS -gt 0 ]; then
    log "WARN" "Backup verification completed with warnings"
    exit 0
  else
    log "INFO" "All backups verified successfully"
    exit 0
  fi
}

# Run main function
main "$@"
