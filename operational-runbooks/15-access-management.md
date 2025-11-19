# RB-015: Access Management | 存取管理

**Runbook ID**: RB-015  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Security Team / IT  
**Tier Alignment**: L3-L5

---

## Overview

Procedures for managing user access, permissions, and authentication across the platform including onboarding, offboarding, and access reviews.

---

## Access Levels

| Role          | Access        | Permissions                            |
| ------------- | ------------- | -------------------------------------- |
| **Admin**     | Full system   | All operations                         |
| **Developer** | Code & deploy | Read/write code, deploy to dev/staging |
| **Operator**  | Operations    | Service management, monitoring         |
| **Read-Only** | View only     | Read logs, metrics, docs               |

---

## User Onboarding

### Step 1: Create Account

```bash
# Create user in Identity Service
curl -X POST http://localhost:3001/api/admin/users \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "role": "developer",
    "name": "New User"
  }'
```

### Step 2: Assign Permissions

```bash
# GitHub access
gh api /orgs/<org>/memberships/<username> -X PUT \
  -f role=member

# Kubernetes RBAC
kubectl create rolebinding developer-binding \
  --clusterrole=developer \
  --user=newuser@example.com \
  --namespace=production
```

### Step 3: Setup MFA

```bash
# Require MFA for user
psql -c "UPDATE users SET mfa_required=true WHERE email='newuser@example.com';"
```

---

## User Offboarding

### Step 1: Disable Access

```bash
# Disable user account
curl -X PATCH http://localhost:3001/api/admin/users/<user-id> \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"status": "disabled"}'
```

### Step 2: Revoke Credentials

```bash
# Revoke API keys
psql -c "UPDATE api_keys SET revoked=true WHERE user_id='<user-id>';"

# Remove from GitHub
gh api /orgs/<org>/memberships/<username> -X DELETE

# Remove Kubernetes access
kubectl delete rolebinding <binding-name>
```

### Step 3: Transfer Ownership

```bash
# Reassign owned resources
# Update ownership in database
psql -c "UPDATE resources SET owner_id='<new-owner-id>' WHERE owner_id='<old-owner-id>';"
```

---

## Access Review (Quarterly)

```bash
# List all users and their roles
psql -c "SELECT email, role, last_login, created_at FROM users ORDER BY last_login DESC;"

# Identify inactive users (>90 days)
psql -c "SELECT email, role, last_login FROM users WHERE last_login < NOW() - INTERVAL '90 days';"

# Review admin accounts
psql -c "SELECT email, role, mfa_enabled FROM users WHERE role='admin';"
```

---

## Emergency Access Revocation

```bash
# Immediately disable user
psql -c "UPDATE users SET status='disabled', api_access_revoked=true WHERE email='user@example.com';"

# Force logout all sessions
redis-cli DEL "session:user:<user-id>:*"

# Revoke all tokens
psql -c "UPDATE tokens SET revoked=true WHERE user_id='<user-id>';"
```

---

## Related: RB-013, 07-security/CRITICAL_SECURITY_GUIDELINES.md
