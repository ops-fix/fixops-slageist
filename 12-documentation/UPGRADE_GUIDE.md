# Upgrade Guide - AI Architect Platform

> **Last Updated**: 2025-11-18  
> **Applies to**: AI Architect Platform v1.0.0+

This guide provides comprehensive instructions for upgrading the AI Architect Platform across versions and tier levels.

---

## Table of Contents

- [Overview](#overview)
- [Before You Upgrade](#before-you-upgrade)
- [Version Upgrades](#version-upgrades)
- [Tier Level Upgrades](#tier-level-upgrades)
- [Rollback Procedures](#rollback-procedures)
- [Troubleshooting](#troubleshooting)
- [Support](#support)

---

## Overview

The AI Architect Platform supports two types of upgrades:

1. **Version Upgrades**: Moving between platform versions (e.g., 1.0.0 → 2.0.0 → 2.0.1)
2. **Tier Level Upgrades**: Advancing module maturity levels (L1 → L2 → L3 → L4 → L5)

### Semantic Versioning

This project follows [Semantic Versioning](https://semver.org/):

- **MAJOR** (X.0.0): Breaking changes, significant architectural updates
- **MINOR** (x.Y.0): New features, backward-compatible additions
- **PATCH** (x.y.Z): Bug fixes, security patches, documentation updates

### Tier Maturity Levels

- **L1-standalone**: Independent implementation (local development, low risk)
- **L2-kubernetes**: Kubernetes-native (containerized, medium risk)
- **L3-enterprise**: Enterprise governance (policies, compliance, medium-high risk)
- **L4-multicloud**: Multi-cloud orchestration (cross-cloud, high risk)
- **L5-autonomous**: Autonomous self-healing (AI-driven, very-high risk)

---

## Before You Upgrade

### Pre-Upgrade Checklist

Complete this checklist before starting any upgrade:

- [ ] Review [CHANGELOG.md](../CHANGELOG.md) for breaking changes
- [ ] Check compatibility matrix for your current version
- [ ] Verify system requirements and dependencies
- [ ] Create complete backup of all data and configurations
- [ ] Test upgrade in staging/development environment first
- [ ] Schedule maintenance window with stakeholders
- [ ] Verify rollback plan is in place
- [ ] Ensure all team members are aware of upgrade schedule
- [ ] Document current system state and configuration

### System Requirements

#### Minimum Requirements (L1-L2)

- **OS**: Linux (Ubuntu 20.04+, RHEL 8+) or macOS
- **CPU**: 4 cores
- **Memory**: 8 GB RAM
- **Storage**: 50 GB available
- **Docker**: 20.10+
- **Docker Compose**: 2.0+
- **Node.js**: 18+
- **npm/pnpm**: Latest stable

#### Recommended Requirements (L3-L5)

- **OS**: Linux (Ubuntu 22.04+, RHEL 9+)
- **CPU**: 8+ cores
- **Memory**: 16+ GB RAM
- **Storage**: 100+ GB available (SSD recommended)
- **Kubernetes**: 1.25+ (for L2+)
- **PostgreSQL**: 14+
- **Redis**: 7+

### Backup Procedures

Always create backups before upgrading:

```bash
# 1. Create backup directory
mkdir -p backups/$(date +%Y%m%d-%H%M%S)
BACKUP_DIR=backups/$(date +%Y%m%d-%H%M%S)

# 2. Backup database
docker-compose exec database pg_dump -U postgres ai_architect > $BACKUP_DIR/database.sql

# 3. Backup Redis data
docker-compose exec redis redis-cli SAVE
docker cp $(docker-compose ps -q redis):/data/dump.rdb $BACKUP_DIR/redis-dump.rdb

# 4. Backup configuration files
cp -r .env* docker-compose*.yml $BACKUP_DIR/

# 5. Backup volumes
docker run --rm -v ops-core-root-system_postgres_data:/data \
  -v $(pwd)/$BACKUP_DIR:/backup alpine \
  tar czf /backup/postgres_data.tar.gz -C /data .

docker run --rm -v ops-core-root-system_redis_data:/data \
  -v $(pwd)/$BACKUP_DIR:/backup alpine \
  tar czf /backup/redis_data.tar.gz -C /data .

# 6. Verify backup
ls -lh $BACKUP_DIR/
```

### Testing Environment

Always test upgrades in a non-production environment first:

```bash
# Set up staging environment
cp .env.example .env.staging
docker-compose -f docker-compose.staging.yml up -d

# Run upgrade process in staging
# (Follow version-specific upgrade steps)

# Verify staging functionality
npm run test:e2e
```

---

## Version Upgrades

### Version Compatibility Matrix

| Current Version | Target Version | Direct Upgrade | Notes                          |
| --------------- | -------------- | -------------- | ------------------------------ |
| 1.0.0           | 2.0.0          | ✅ Yes         | Review breaking changes        |
| 1.0.0           | 2.0.1          | ✅ Yes         | Major version change required  |
| 2.0.0           | 2.0.1          | ✅ Yes         | Patch upgrade, minimal changes |
| 2.0.1           | 2.1.0          | ✅ Yes         | Minor upgrade when available   |

### Upgrading from 1.0.0 to 2.0.0

**⚠️ BREAKING CHANGES**: This is a major version upgrade with significant architectural changes.

#### Overview of Changes

- Migrated from monolithic to modular tier-based architecture
- Reorganized repository into 13 functional domains
- Introduced L1-L5 maturity level system
- Enhanced security with SLSA attestation and SBOM
- New AI governance and auto-remediation capabilities

#### Pre-Upgrade Steps

1. **Review Breaking Changes**:
   ```bash
   # Review changelog
   cat CHANGELOG.md | grep -A 50 "\[2.0.0\]"
   ```

2. **Backup Everything** (see [Backup Procedures](#backup-procedures))

3. **Check Custom Configurations**:
   - Review any custom scripts or configurations
   - Update references to old directory structure
   - Update any hardcoded paths or imports

#### Upgrade Steps

```bash
# 1. Stop all services
docker-compose down

# 2. Pull latest code
git fetch --all --tags
git checkout tags/v2.0.0

# 3. Update dependencies
npm install
pnpm install  # if using pnpm

# 4. Update configuration files
cp .env.example .env
# Manually merge your custom settings from backup

# 5. Database migrations
docker-compose up -d database
sleep 10
npm run db:migrate

# 6. Start infrastructure layer
docker-compose up -d database redis

# 7. Start core services
docker-compose up -d identity event-bus lifecycle

# 8. Start AI and governance layer
docker-compose up -d ai-agent policy-evaluator

# 9. Start application layer
docker-compose up -d backend frontend

# 10. Start monitoring
docker-compose up -d fixops-slageist prometheus grafana

# 11. Verify all services
npm run verify:services
```

#### Post-Upgrade Verification

```bash
# 1. Check service health
curl http://localhost:3001/health  # Identity
curl http://localhost:3002/health  # AI Agent
curl http://localhost:3003/health  # Policy Evaluator
curl http://localhost:3004/health  # Backend
curl http://localhost:3010/health  # FixOps SLAgeist

# 2. Run smoke tests
npm run test:smoke

# 3. Verify UI accessibility
open http://localhost:5173

# 4. Check system consciousness
curl http://localhost:3010/consciousness | jq

# 5. Review logs for errors
docker-compose logs --tail=100 | grep -i error
```

### Upgrading from 2.0.0 to 2.0.1

**Type**: Patch upgrade (bug fixes and minor improvements)

#### Overview of Changes

- Improved path detection heuristics
- Enhanced AI governance policy evaluation
- Optimized FixOps SLAgeist performance
- Fixed permission detection issues
- Improved containerized deployment stability

#### Upgrade Steps

```bash
# 1. Create backup (see Backup Procedures)

# 2. Pull latest code
git fetch --all --tags
git checkout tags/v2.0.1

# 3. Update dependencies (if needed)
npm update

# 4. Restart services with new version
docker-compose pull
docker-compose up -d

# 5. Verify upgrade
docker-compose ps
docker-compose logs --tail=50

# 6. Run validation
npm run test:smoke
```

#### Post-Upgrade Verification

```bash
# Check version
curl http://localhost:3004/api/version

# Verify all services are running
npm run verify:services
```

---

## Tier Level Upgrades

### Tier Upgrade Overview

Tier upgrades move modules from one maturity level to another. Each tier has specific requirements and validation criteria.

### Prerequisites by Tier

#### Upgrading to L2 (Kubernetes)

**Requirements**:
- [ ] L1 implementation complete and stable
- [ ] Kubernetes cluster available (1.25+)
- [ ] Container registry configured
- [ ] Helm 3.0+ installed

**Validation**:
- [ ] Schema validation passes
- [ ] Contract validation passes
- [ ] Container tests pass

#### Upgrading to L3 (Enterprise)

**Requirements**:
- [ ] L2 implementation complete and stable
- [ ] Policy management system configured
- [ ] End-to-end tests implemented
- [ ] Observability stack deployed

**Validation**:
- [ ] All L2 checks pass
- [ ] End-to-end tests pass
- [ ] Policy scans pass
- [ ] Cross-module integration verified

#### Upgrading to L4 (Multi-Cloud)

**Requirements**:
- [ ] L3 implementation complete and stable
- [ ] Multi-cloud infrastructure available
- [ ] Security scanning tools configured
- [ ] SBOM generation implemented
- [ ] Chaos testing framework ready

**Validation**:
- [ ] All L3 checks pass
- [ ] Security scans pass (no critical issues)
- [ ] SBOM attestation successful
- [ ] Chaos tests pass
- [ ] High availability verified

#### Upgrading to L5 (Autonomous)

**Requirements**:
- [ ] L4 implementation complete and stable
- [ ] AI governance framework deployed
- [ ] Provenance tracking implemented
- [ ] Disaster recovery strategy documented
- [ ] Compliance requirements met

**Validation**:
- [ ] All L4 checks pass
- [ ] Provenance verification successful
- [ ] DR strategy validated
- [ ] Autonomous healing capabilities verified
- [ ] Enterprise compliance checks pass

### Tier Upgrade Process

#### Step 1: Assess Current Tier

```bash
# Check current module tier status
./verify-structure.sh

# Review module configurations
find . -name "module.yaml" -exec grep -H "tier:" {} \;
```

#### Step 2: Prepare for Upgrade

```bash
# For a specific module (example: identity service L1 → L2)
cd 01-core/identity/

# Review tier requirements
cat identity-L1/README.md
cat identity-L2/README.md

# Copy L1 implementation to L2 base
# (Customize based on L2 requirements)
```

#### Step 3: Implement Tier-Specific Requirements

**For L1 → L2 (Kubernetes)**:

```bash
# 1. Create Dockerfile
cat > identity-L2/Dockerfile << 'EOF'
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["node", "src/index.js"]
EOF

# 2. Create Kubernetes manifests
mkdir -p identity-L2/manifests
cat > identity-L2/manifests/deployment.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: identity-service
spec:
  replicas: 2
  selector:
    matchLabels:
      app: identity-service
  template:
    metadata:
      labels:
        app: identity-service
    spec:
      containers:
      - name: identity
        image: identity-service:latest
        ports:
        - containerPort: 3001
        env:
        - name: NODE_ENV
          value: production
EOF

# 3. Add contract tests
mkdir -p identity-L2/tests/contract
npm install --save-dev @pact-foundation/pact
```

**For L2 → L3 (Enterprise)**:

```bash
# 1. Add policy definitions
mkdir -p identity-L3/manifests/policies
cat > identity-L3/manifests/policies/rbac.rego << 'EOF'
package identity.rbac

default allow = false

allow {
  input.method == "GET"
  input.path = ["api", "users", user_id]
  input.user.id == user_id
}
EOF

# 2. Add E2E tests
mkdir -p identity-L3/tests/e2e
npm install --save-dev playwright
```

**For L3 → L4 (Multi-Cloud)**:

```bash
# 1. Add security scanning
cat > identity-L4/.github/workflows/security-scan.yml << 'EOF'
name: Security Scan
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Semgrep
        uses: returntocorp/semgrep-action@v1
      - name: Run Trivy
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
EOF

# 2. Generate SBOM
npm install --save-dev @cyclonedx/cyclonedx-npm
npx cyclonedx-npm --output-file identity-L4/sbom.json

# 3. Add chaos tests
mkdir -p identity-L4/tests/chaos
npm install --save-dev @chaos-mesh/chaos-mesh
```

**For L4 → L5 (Autonomous)**:

```bash
# 1. Implement provenance tracking
cat > identity-L5/provenance.json << 'EOF'
{
  "_type": "https://in-toto.io/Statement/v0.1",
  "subject": [{"name": "identity-service", "digest": {"sha256": "..."}}],
  "predicateType": "https://slsa.dev/provenance/v0.2",
  "predicate": {
    "builder": {"id": "https://github.com/actions/runner"},
    "buildType": "https://github.com/actions/workflow",
    "materials": []
  }
}
EOF

# 2. Document DR strategy
cat > identity-L5/DR_STRATEGY.md << 'EOF'
# Disaster Recovery Strategy

## RTO: 1 hour
## RPO: 15 minutes

### Backup Procedures
- Automated hourly backups
- Cross-region replication

### Recovery Procedures
1. Activate standby region
2. Restore from latest backup
3. Verify data integrity
4. Update DNS records
EOF
```

#### Step 4: Run Tier Validation

```bash
# Run tier-specific validation script
./verify-all-modules.sh

# For specific module tier
npm run validate:module -- identity@L2

# Run required checks for tier
npm run test:contract    # L2
npm run test:e2e         # L3
npm run test:security    # L4
npm run test:provenance  # L5
```

#### Step 5: Update Module Configuration

```yaml
# Update module.yaml for new tier
moduleId: 'core.identity@L2'
name: 'Identity Service'
version: '2.0.0'
tier: 'L2'
stability: 'stable'
riskLevel: 'medium'
requiredChecks:
  - schema-validate
  - contract-tests
```

---

## Rollback Procedures

### When to Rollback

Consider rollback if:

- Critical functionality is broken
- Data integrity issues detected
- Performance degradation > 50%
- Security vulnerabilities introduced
- Rollback window not yet expired

### Version Rollback

```bash
# 1. Stop all services
docker-compose down

# 2. Restore from backup
BACKUP_DIR=backups/20251118-120000  # Use your backup timestamp

# 3. Checkout previous version
git checkout tags/v2.0.0  # or previous stable version

# 4. Restore database
docker-compose up -d database
sleep 10
docker-compose exec -T database psql -U postgres ai_architect < $BACKUP_DIR/database.sql

# 5. Restore Redis
docker cp $BACKUP_DIR/redis-dump.rdb $(docker-compose ps -q redis):/data/dump.rdb
docker-compose restart redis

# 6. Restore volumes
docker run --rm -v ops-core-root-system_postgres_data:/data \
  -v $(pwd)/$BACKUP_DIR:/backup alpine \
  tar xzf /backup/postgres_data.tar.gz -C /data

# 7. Restore configuration
cp $BACKUP_DIR/.env .env
cp $BACKUP_DIR/docker-compose.yml docker-compose.yml

# 8. Start services in order
docker-compose up -d database redis
sleep 5
docker-compose up -d identity event-bus lifecycle
sleep 3
docker-compose up -d ai-agent policy-evaluator
sleep 3
docker-compose up -d backend frontend
docker-compose up -d fixops-slageist prometheus grafana

# 9. Verify rollback
npm run verify:services
npm run test:smoke
```

### Tier Rollback

```bash
# 1. Identify module and tier to rollback
MODULE_PATH="01-core/identity"
FROM_TIER="L3"
TO_TIER="L2"

# 2. Stop services for that module
docker-compose stop identity

# 3. Switch tier implementation
cd $MODULE_PATH
# Use configuration from lower tier

# 4. Update module.yaml
sed -i "s/tier: '$FROM_TIER'/tier: '$TO_TIER'/" module.yaml

# 5. Restart service
docker-compose up -d identity

# 6. Verify functionality
npm run test:module -- identity@$TO_TIER
```

---

## Troubleshooting

### Common Upgrade Issues

#### Issue: Service Won't Start After Upgrade

**Symptoms**:
- Service container exits immediately
- Error logs show missing dependencies

**Solution**:
```bash
# 1. Check logs
docker-compose logs service-name

# 2. Verify dependencies installed
docker-compose exec service-name npm list

# 3. Rebuild container
docker-compose build --no-cache service-name
docker-compose up -d service-name

# 4. Check environment variables
docker-compose exec service-name env | grep -i config
```

#### Issue: Database Migration Fails

**Symptoms**:
- Migration script errors
- Database schema version mismatch

**Solution**:
```bash
# 1. Check current migration status
docker-compose exec database psql -U postgres ai_architect \
  -c "SELECT * FROM schema_migrations ORDER BY version DESC LIMIT 5;"

# 2. Rollback failed migration
npm run db:rollback

# 3. Re-run migration with verbose output
npm run db:migrate -- --verbose

# 4. If still failing, restore from backup and retry
```

#### Issue: Performance Degradation

**Symptoms**:
- Slow response times
- High CPU/memory usage
- Timeouts

**Solution**:
```bash
# 1. Check resource usage
docker stats

# 2. Review logs for errors
docker-compose logs --tail=500 | grep -i "error\|warning\|timeout"

# 3. Check database performance
docker-compose exec database psql -U postgres ai_architect \
  -c "SELECT * FROM pg_stat_activity WHERE state != 'idle';"

# 4. Restart services individually
docker-compose restart backend
docker-compose restart ai-agent

# 5. Consider rollback if issues persist
```

#### Issue: Configuration Mismatch

**Symptoms**:
- Services can't connect to each other
- Authentication failures

**Solution**:
```bash
# 1. Compare configurations
diff .env $BACKUP_DIR/.env

# 2. Verify service discovery
docker-compose exec backend ping -c 3 identity

# 3. Check network configuration
docker network ls
docker network inspect ops-core-root-system_default

# 4. Restart with correct configuration
docker-compose down
docker-compose up -d
```

### Getting Help

#### Diagnostic Information

When reporting issues, include:

```bash
# System information
cat > diagnostic-info.txt << 'EOF'
# Platform version
git describe --tags

# Docker version
docker --version
docker-compose --version

# Service status
docker-compose ps

# Recent logs (last 100 lines)
docker-compose logs --tail=100

# Resource usage
docker stats --no-stream

# Network info
docker network ls
EOF

# Generate diagnostic report
bash diagnostic-info.txt > diagnostic-report-$(date +%Y%m%d-%H%M%S).txt
```

#### Log Collection

```bash
# Collect all logs
docker-compose logs --since 1h > logs-$(date +%Y%m%d-%H%M%S).txt

# Collect specific service logs
docker-compose logs backend --since 1h > backend-logs.txt
```

---

## Support

### Documentation Resources

- **Main README**: [README.md](../README.md)
- **Operations Manual**: [OPERATIONS_MANUAL.md](../OPERATIONS_MANUAL.md)
- **Configuration Reference**: [CONFIGURATION_REFERENCE.md](../CONFIGURATION_REFERENCE.md)
- **Module Catalog**: [MODULE_CATALOG.md](../MODULE_CATALOG.md)
- **Changelog**: [CHANGELOG.md](../CHANGELOG.md)

### Community Support

- **GitHub Issues**: [Report an issue](https://github.com/root-gov-dev/ops-core-root-system/issues)
- **Discussions**: [Community discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions)
- **Documentation**: [Online docs](https://docs.ai-architect-platform.com)

### Emergency Contacts

For critical production issues:

- **Email**: ops@ai-architect-platform.com
- **Slack**: #platform-support
- **On-Call**: See internal documentation

---

## Appendix

### Version History

| Version | Release Date | Type  | Key Changes                      |
| ------- | ------------ | ----- | -------------------------------- |
| 2.0.1   | 2025-11-17   | Patch | Bug fixes and optimizations      |
| 2.0.0   | 2025-01-15   | Major | Tier architecture, AI governance |
| 1.0.0   | 2024-12-01   | Major | Initial release                  |

### Tier Comparison Matrix

| Feature                | L1  | L2  | L3  | L4  | L5  |
| ---------------------- | --- | --- | --- | --- | --- |
| Local Development      | ✅  | ✅  | ✅  | ✅  | ✅  |
| Container Support      | ❌  | ✅  | ✅  | ✅  | ✅  |
| Kubernetes Native      | ❌  | ✅  | ✅  | ✅  | ✅  |
| Policy Enforcement     | ❌  | ❌  | ✅  | ✅  | ✅  |
| Multi-Cloud Support    | ❌  | ❌  | ❌  | ✅  | ✅  |
| Auto-Remediation       | ❌  | ❌  | ❌  | ❌  | ✅  |
| Security Scanning      | ❌  | ❌  | ✅  | ✅  | ✅  |
| SBOM Generation        | ❌  | ❌  | ❌  | ✅  | ✅  |
| Provenance Tracking    | ❌  | ❌  | ❌  | ❌  | ✅  |
| Disaster Recovery      | ❌  | ❌  | ✅  | ✅  | ✅  |
| Enterprise Compliance  | ❌  | ❌  | ✅  | ✅  | ✅  |
| Autonomous Healing     | ❌  | ❌  | ❌  | ❌  | ✅  |

### Useful Commands Reference

```bash
# Version management
git tag -l                           # List all versions
git describe --tags                  # Show current version
git checkout tags/v2.0.1            # Switch to specific version

# Service management
docker-compose up -d                 # Start all services
docker-compose down                  # Stop all services
docker-compose restart service-name  # Restart specific service
docker-compose logs -f service-name  # Follow service logs

# Health checks
npm run verify:services              # Verify all services
npm run test:smoke                   # Run smoke tests
npm run test:e2e                     # Run E2E tests

# Database operations
npm run db:migrate                   # Run migrations
npm run db:rollback                  # Rollback migration
npm run db:seed                      # Seed database

# Backup and restore
./scripts/backup.sh                  # Create backup
./scripts/restore.sh BACKUP_DIR      # Restore from backup
```

---

**End of Upgrade Guide**

For additional assistance, please refer to the [Operations Manual](../OPERATIONS_MANUAL.md) or contact support.
