# RB-007: Database Recovery | 資料庫恢復

**Runbook ID**: RB-007  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Database Team / SRE  
**Severity**: P0-P1  

---

## Overview

Procedures for PostgreSQL database recovery including backup restoration, point-in-time recovery, and disaster recovery scenarios.

---

## Recovery Scenarios

### 1. Database Corruption

```bash
# Stop all services
docker-compose stop

# Restore from latest backup
pg_restore -h localhost -U postgres -d production backup-2025-11-17.dump

# Restart services
docker-compose up -d
```

### 2. Accidental Data Deletion

```bash
# Point-in-time recovery
pg_restore --data-only --table=users backup.dump

# Verify data
psql -c "SELECT count(*) FROM users;"
```

### 3. Complete Database Loss

```bash
# Restore from S3/Backup Service
aws s3 cp s3://backups/database/latest.dump ./

# Create new database
createdb -h localhost -U postgres production_new

# Restore
pg_restore -h localhost -U postgres -d production_new latest.dump

# Switch to new database
# Update connection strings and restart services
```

---

## Backup Verification

```bash
# Test backup integrity
pg_restore --list backup.dump | head -20

# Test restore to temporary database
createdb test_restore
pg_restore -d test_restore backup.dump
```

---

## Related: RB-006, RB-016
