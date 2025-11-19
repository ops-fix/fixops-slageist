# RB-016: Backup & Restore | 備份與恢復

**Runbook ID**: RB-016  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Platform Operations / DBA  
**Tier Alignment**: L3-L5

---

## Overview

Comprehensive backup and restore procedures for databases, configurations, and critical data ensuring business continuity and disaster recovery capability.

---

## Backup Schedule

| Type            | Frequency      | Retention | Storage       |
| --------------- | -------------- | --------- | ------------- |
| **Full DB**     | Daily 2 AM UTC | 30 days   | S3/GCS        |
| **Incremental** | Every 6 hours  | 7 days    | S3/GCS        |
| **Config**      | On change      | 90 days   | Git + S3      |
| **Logs**        | Continuous     | 30 days   | Elasticsearch |

---

## Database Backup

### Manual Backup

```bash
# PostgreSQL full backup
pg_dump -h localhost -U postgres -F c -d production -f backup-$(date +%Y%m%d-%H%M%S).dump

# Compress
gzip backup-*.dump

# Upload to S3
aws s3 cp backup-*.dump.gz s3://backups/database/

# Verify
pg_restore --list backup-*.dump.gz | head -20
```

### Automated Backup Script

```bash
#!/bin/bash
# /scripts/ops/backup-database.sh

TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="backup-$TIMESTAMP.dump"
S3_BUCKET="s3://backups/database"

# Create backup
pg_dump -h $DB_HOST -U $DB_USER -F c -d $DB_NAME -f $BACKUP_FILE

# Compress
gzip $BACKUP_FILE

# Upload to S3
aws s3 cp $BACKUP_FILE.gz $S3_BUCKET/

# Verify upload
aws s3 ls $S3_BUCKET/$BACKUP_FILE.gz

# Cleanup old backups (keep last 30 days)
find /backups -name "backup-*.dump.gz" -mtime +30 -delete

# Log
echo "Backup completed: $BACKUP_FILE.gz" | logger
```

---

## Configuration Backup

```bash
# Backup all ConfigMaps
kubectl get configmap --all-namespaces -o yaml > configmaps-$(date +%Y%m%d).yaml

# Backup Secrets (encrypted)
kubectl get secrets --all-namespaces -o yaml | age -r <public-key> > secrets-$(date +%Y%m%d).yaml.enc

# Backup to Git
git add configmaps-*.yaml
git commit -m "Backup: $(date +%Y%m%d)"
git push
```

---

## Restore Procedures

### Database Restore

```bash
# Stop services
docker-compose stop backend ai-agent

# Download backup from S3
aws s3 cp s3://backups/database/backup-20251117-020000.dump.gz ./

# Decompress
gunzip backup-20251117-020000.dump.gz

# Restore
pg_restore -h localhost -U postgres -d production -c backup-20251117-020000.dump

# Verify
psql -c "SELECT count(*) FROM users;"

# Restart services
docker-compose up -d
```

### Point-in-Time Recovery

```bash
# Restore to specific timestamp
pg_restore --data-only \
  --table=<table> \
  --where="created_at <= '2025-11-17 10:00:00'" \
  backup.dump
```

### Configuration Restore

```bash
# Restore ConfigMaps
kubectl apply -f configmaps-20251117.yaml

# Restore Secrets (decrypt first)
age -d -i <private-key> secrets-20251117.yaml.enc | kubectl apply -f -
```

---

## Backup Verification

### Daily Verification

```bash
#!/bin/bash
# Verify latest backup

LATEST_BACKUP=$(aws s3 ls s3://backups/database/ | sort | tail -1 | awk '{print $4}')

# Download
aws s3 cp s3://backups/database/$LATEST_BACKUP ./

# Test restore to temp database
createdb test_restore
pg_restore -d test_restore $LATEST_BACKUP

# Verify data
psql -d test_restore -c "SELECT count(*) FROM users;"

# Cleanup
dropdb test_restore
rm $LATEST_BACKUP

echo "Backup verification: OK"
```

---

## Disaster Recovery

### Full System Recovery

1. **Provision Infrastructure**

```bash
# Deploy infrastructure
terraform apply

# Deploy Kubernetes cluster
eksctl create cluster -f cluster.yaml
```

2. **Restore Configuration**

```bash
# Apply all configs
kubectl apply -f config/
```

3. **Restore Database**

```bash
# Restore from latest backup
aws s3 cp s3://backups/database/latest.dump.gz ./
gunzip latest.dump.gz
pg_restore -d production latest.dump
```

4. **Deploy Applications**

```bash
# Deploy all services
kubectl apply -f k8s/
```

5. **Verify & Test**

```bash
# Health check all services
./scripts/ops/daily-health-check.sh

# Run smoke tests
./scripts/ops/smoke-tests.sh
```

---

## Backup Monitoring

```promql
# Backup age (should be < 24h)
time() - backup_last_success_timestamp_seconds > 86400

# Backup size trend
backup_size_bytes

# Backup duration
backup_duration_seconds
```

---

## Recovery Time Objectives (RTO)

| Scenario              | RTO        | RPO                     |
| --------------------- | ---------- | ----------------------- |
| **Single Service**    | 15 minutes | 0 (no data loss)        |
| **Database**          | 30 minutes | 6 hours (incremental)   |
| **Full System**       | 2 hours    | 24 hours (daily backup) |
| **Disaster Recovery** | 4 hours    | 24 hours                |

---

## Best Practices

1. **Test restores regularly** (monthly)
2. **Encrypt backups** at rest and in transit
3. **Store off-site** (different region/cloud)
4. **Automate backup verification**
5. **Document restore procedures**
6. **Monitor backup health**
7. **Practice DR drills** (quarterly)

---

## Related: RB-007, RB-006
