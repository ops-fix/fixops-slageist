#!/bin/bash
# Rotate all secrets and credentials safely
# Usage: ./scripts/ops/rotate-secrets.sh [--dry-run]

set -e

DRY_RUN=false
if [ "$1" = "--dry-run" ]; then
  DRY_RUN=true
  echo "🔍 DRY RUN MODE - No changes will be made"
fi

echo "🔐 Starting Secret Rotation..."
echo "$(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# Function to generate secure random string
generate_secret() {
  openssl rand -base64 32
}

# Function to rotate database password
rotate_db_password() {
  echo "📦 Rotating Database Password..."
  
  NEW_PASSWORD=$(generate_secret)
  
  if [ "$DRY_RUN" = false ]; then
    # Update in database
    psql -h localhost -U postgres -c "ALTER USER app_user WITH PASSWORD '$NEW_PASSWORD';"
    
    # Update in Kubernetes secret
    kubectl create secret generic database-credentials \
      --from-literal=password="$NEW_PASSWORD" \
      --dry-run=client -o yaml | kubectl apply -f -
    
    # Restart services to pickup new password
    kubectl rollout restart deployment/backend-api
    kubectl rollout restart deployment/ai-agent
    
    echo "✅ Database password rotated"
  else
    echo "🔍 Would rotate database password"
  fi
}

# Function to rotate JWT secret
rotate_jwt_secret() {
  echo "🔑 Rotating JWT Secret..."
  
  NEW_SECRET=$(generate_secret)
  
  if [ "$DRY_RUN" = false ]; then
    # Update in Kubernetes secret
    kubectl create secret generic jwt-secret \
      --from-literal=secret="$NEW_SECRET" \
      --dry-run=client -o yaml | kubectl apply -f -
    
    # Restart identity service
    kubectl rollout restart deployment/identity-service
    
    echo "✅ JWT secret rotated"
  else
    echo "🔍 Would rotate JWT secret"
  fi
}

# Function to rotate API keys
rotate_api_keys() {
  echo "🔐 Rotating API Keys..."
  
  if [ "$DRY_RUN" = false ]; then
    # Revoke old keys
    psql -c "UPDATE api_keys SET revoked=true, revoked_at=NOW() WHERE revoked=false;"
    
    # Generate new keys for active services
    psql -c "INSERT INTO api_keys (service_name, key_value, created_at) 
             SELECT service_name, encode(gen_random_bytes(32), 'hex'), NOW()
             FROM (SELECT DISTINCT service_name FROM api_keys WHERE revoked=true) AS services;"
    
    echo "✅ API keys rotated"
  else
    echo "🔍 Would rotate API keys"
  fi
}

# Function to rotate Redis password
rotate_redis_password() {
  echo "💾 Rotating Redis Password..."
  
  NEW_PASSWORD=$(generate_secret)
  
  if [ "$DRY_RUN" = false ]; then
    # Update Redis config
    kubectl exec -it redis-0 -- redis-cli CONFIG SET requirepass "$NEW_PASSWORD"
    
    # Update secret
    kubectl create secret generic redis-credentials \
      --from-literal=password="$NEW_PASSWORD" \
      --dry-run=client -o yaml | kubectl apply -f -
    
    # Restart dependent services
    kubectl rollout restart deployment/backend-api
    
    echo "✅ Redis password rotated"
  else
    echo "🔍 Would rotate Redis password"
  fi
}

# Main rotation process
echo "Starting rotation process..."
echo ""

rotate_db_password
echo ""

rotate_jwt_secret
echo ""

rotate_api_keys
echo ""

rotate_redis_password
echo ""

echo "🎉 Secret rotation complete!"
echo "$(date '+%Y-%m-%d %H:%M:%S')"

# Log rotation
if [ "$DRY_RUN" = false ]; then
  echo "$(date '+%Y-%m-%d %H:%M:%S') - Secret rotation completed" >> /var/log/secret-rotation.log
fi
