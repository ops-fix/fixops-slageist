# Secrets Operator Integration Module

## Overview
The Secrets Operator Integration module provides unified integration with multiple secrets management operators and backends for secure secrets handling in Kubernetes.

## Purpose
- Integrate with external secrets management systems
- Automate secrets synchronization to Kubernetes
- Enable secrets rotation and lifecycle management
- Support multiple secrets backends
- Enforce secrets security policies
- Provide secrets encryption and access control

## Prerequisites
- Kubernetes cluster (v1.24+)
- Secrets backend (Vault, AWS Secrets Manager, etc.)
- External Secrets Operator or Sealed Secrets
- Service accounts with appropriate permissions

## Development

### Local Development
```bash
# Install External Secrets Operator
helm repo add external-secrets https://charts.external-secrets.io
helm install external-secrets external-secrets/external-secrets

# Install Sealed Secrets
kubectl apply -f https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.24.0/controller.yaml

# Install Vault (dev mode)
helm repo add hashicorp https://helm.releases.hashicorp.com
helm install vault hashicorp/vault --set "server.dev.enabled=true"
```

### Testing
```bash
# Test secret sync
kubectl apply -f examples/external-secret.yaml
kubectl get externalsecret test-secret -w

# Test sealed secret
kubeseal < secret.yaml > sealed-secret.yaml
kubectl apply -f sealed-secret.yaml
```

## External Secrets Integration

### SecretStore Configuration
```yaml
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
  name: vault-backend
  namespace: ai-governance
spec:
  provider:
    vault:
      server: "https://vault.governance.svc:8200"
      path: "secret"
      version: "v2"
      auth:
        kubernetes:
          mountPath: "kubernetes"
          role: "ai-governance"
          serviceAccountRef:
            name: "external-secrets"
```

### ClusterSecretStore
```yaml
apiVersion: external-secrets.io/v1beta1
kind: ClusterSecretStore
metadata:
  name: aws-secrets-manager
spec:
  provider:
    aws:
      service: SecretsManager
      region: us-east-1
      auth:
        jwt:
          serviceAccountRef:
            name: external-secrets-sa
            namespace: external-secrets-system
```

### ExternalSecret
```yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: database-credentials
  namespace: ai-governance
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: vault-backend
    kind: SecretStore
  target:
    name: db-credentials
    creationPolicy: Owner
  data:
    - secretKey: username
      remoteRef:
        key: database/postgres
        property: username
    - secretKey: password
      remoteRef:
        key: database/postgres
        property: password
```

## Vault Integration

### Vault Configuration
```hcl
# Enable Kubernetes auth
vault auth enable kubernetes

# Configure Kubernetes auth
vault write auth/kubernetes/config \
    token_reviewer_jwt="..." \
    kubernetes_host="https://kubernetes.default.svc" \
    kubernetes_ca_cert=@/var/run/secrets/kubernetes.io/serviceaccount/ca.crt

# Create policy
vault policy write ai-governance-policy - <<EOF
path "secret/data/ai-governance/*" {
  capabilities = ["read", "list"]
}
EOF

# Create role
vault write auth/kubernetes/role/ai-governance \
    bound_service_account_names=external-secrets \
    bound_service_account_namespaces=ai-governance \
    policies=ai-governance-policy \
    ttl=24h
```

### Vault Secret
```bash
# Write secret to Vault
vault kv put secret/ai-governance/api-key \
    key="super-secret-key" \
    created_by="admin"

# Read secret
vault kv get secret/ai-governance/api-key
```

## Sealed Secrets

### Generate Sealed Secret
```bash
# Create regular secret
kubectl create secret generic mysecret \
    --from-literal=password=mypassword \
    --dry-run=client -o yaml > secret.yaml

# Seal the secret
kubeseal --format=yaml < secret.yaml > sealed-secret.yaml

# Apply sealed secret (safe to commit to Git)
kubectl apply -f sealed-secret.yaml
```

### SealedSecret Resource
```yaml
apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: mysecret
  namespace: ai-governance
spec:
  encryptedData:
    password: AgBx3V8Y...encrypted-data...
  template:
    metadata:
      labels:
        app: platform-api
    type: Opaque
```

## AWS Secrets Manager Integration

### SecretStore for AWS
```yaml
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
  name: aws-secretsmanager
  namespace: ai-governance
spec:
  provider:
    aws:
      service: SecretsManager
      region: us-east-1
      auth:
        jwt:
          serviceAccountRef:
            name: platform-api-sa
```

### ExternalSecret for AWS
```yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: platform-api-secrets
  namespace: ai-governance
spec:
  refreshInterval: 15m
  secretStoreRef:
    name: aws-secretsmanager
    kind: SecretStore
  target:
    name: api-secrets
  dataFrom:
    - extract:
        key: /ai-governance/platform-api
```

## Azure Key Vault Integration

### SecretStore for Azure
```yaml
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
  name: azure-keyvault
  namespace: ai-governance
spec:
  provider:
    azurekv:
      authType: ManagedIdentity
      vaultUrl: "https://my-vault.vault.azure.net"
      identityId: "/subscriptions/.../managedIdentities/external-secrets"
```

## GCP Secret Manager Integration

### SecretStore for GCP
```yaml
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
  name: gcp-secretmanager
  namespace: ai-governance
spec:
  provider:
    gcpsm:
      projectID: "my-project"
      auth:
        workloadIdentity:
          clusterLocation: us-central1
          clusterName: prod-cluster
          serviceAccountRef:
            name: external-secrets-sa
```

## Secrets Rotation

### Automatic Rotation
```yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: rotating-secret
spec:
  refreshInterval: 5m  # Check for updates every 5 minutes
  secretStoreRef:
    name: vault-backend
  target:
    name: app-secret
    creationPolicy: Owner
    deletionPolicy: Retain
  data:
    - secretKey: api-key
      remoteRef:
        key: rotating-keys/api
```

### Rotation Policy (Vault)
```hcl
# Enable database secrets engine
vault secrets enable database

# Configure with rotation
vault write database/config/postgres \
    plugin_name=postgresql-database-plugin \
    connection_url="postgresql://{{username}}:{{password}}@postgres:5432/db" \
    allowed_roles="*" \
    username="vault" \
    password="vault-password" \
    password_policy="rotation-policy"

# Create rotation policy
vault write sys/policies/password/rotation-policy \
    policy=@rotation-policy.hcl
```

## Secret Templates

### Multiple Secret Sources
```yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: combined-secrets
spec:
  target:
    name: app-config
    template:
      type: Opaque
      data:
        config.yaml: |
          database:
            host: {{ .db_host }}
            username: {{ .db_user }}
            password: {{ .db_pass }}
          api:
            key: {{ .api_key }}
  data:
    - secretKey: db_host
      remoteRef:
        key: database/config
        property: host
    - secretKey: db_user
      remoteRef:
        key: database/credentials
        property: username
    - secretKey: db_pass
      remoteRef:
        key: database/credentials
        property: password
    - secretKey: api_key
      remoteRef:
        key: api/keys
        property: primary
```

## Monitoring

### Check Secret Sync Status
```bash
# Get ExternalSecret status
kubectl get externalsecret -A

# Describe for details
kubectl describe externalsecret database-credentials

# Check secret store
kubectl get secretstore -A
```

### Metrics
```bash
# External Secrets Operator metrics
externalsecret_sync_calls_total
externalsecret_sync_calls_error
externalsecret_status_condition{condition="Ready"}
```

## Governance Integration
This module integrates with the AI governance framework:
- Uses identity from `01-core/identity`
- Integrates with `04-platform/operators`
- Monitored via `08-observability/logging`
- Enforced by `07-security/policy-enforcement`
