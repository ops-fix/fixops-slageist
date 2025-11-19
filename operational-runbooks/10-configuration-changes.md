# RB-010: Configuration Changes | 配置變更

**Runbook ID**: RB-010  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Platform Operations Team  
**Tier Alignment**: L2-L5

---

## Overview

Safe procedures for making configuration changes to services, including environment variables, feature flags, and service configurations.

---

## Change Types

| Type                     | Risk   | Approval      | Testing           |
| ------------------------ | ------ | ------------- | ----------------- |
| **Environment Variable** | Low    | Team Lead     | Smoke test        |
| **Feature Flag**         | Low    | Self          | Unit tests        |
| **Service Config**       | Medium | Tech Lead     | Integration tests |
| **Database Config**      | High   | DBA + Manager | Full test suite   |

---

## Procedures

### 1. Environment Variable Change

```bash
# 1. Update .env or ConfigMap
vi .env  # or kubectl edit configmap

# 2. Restart affected service
docker-compose restart <service>

# 3. Verify
docker-compose exec <service> env | grep <VAR>

# 4. Monitor for 15 minutes
```

### 2. Feature Flag Toggle

```bash
# Update via API or admin panel
curl -X POST http://localhost:3004/api/admin/feature-flags \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"flag": "new_feature", "enabled": true}'

# Verify
curl http://localhost:3004/api/feature-flags/new_feature
```

### 3. Service Configuration

```yaml
# config/backend.yaml
server:
  port: 3004
  timeout: 30s  # Changed from 10s

# Apply changes
kubectl apply -f config/backend.yaml
kubectl rollout restart deployment/backend-api
```

---

## Rollback

```bash
# Revert configuration
git checkout HEAD~1 config/
docker-compose restart <service>

# or Kubernetes
kubectl rollout undo deployment/<name>
```

---

## Best Practices

1. Change one config at a time
2. Test in non-production first
3. Have rollback plan ready
4. Monitor after changes
5. Document all changes

---

## Related: RB-008, RB-009
