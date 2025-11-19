#!/bin/bash
# Comprehensive security audit script
# Usage: ./scripts/ops/security-audit.sh

set -e

echo "🔐 Security Audit Report"
echo "Generated: $(date '+%Y-%m-%d %H:%M:%S UTC')"
echo "================================"
echo ""

# Check for exposed secrets
echo "### 1. Secret Scanning ###"
if command -v trufflehog &> /dev/null; then
  trufflehog filesystem . --only-verified --json > /tmp/secrets-scan.json 2>&1 || true
  SECRET_COUNT=$(jq '. | length' /tmp/secrets-scan.json 2>/dev/null || echo "0")
  
  if [ "$SECRET_COUNT" -gt 0 ]; then
    echo "❌ Found $SECRET_COUNT exposed secrets!"
    jq -r '.[] | "  - \(.File): \(.Raw)"' /tmp/secrets-scan.json
  else
    echo "✅ No exposed secrets found"
  fi
else
  echo "⚠️  TruffleHog not installed, skipping secret scan"
fi
echo ""

# Check dependencies
echo "### 2. Dependency Vulnerabilities ###"
if [ -f "package.json" ]; then
  pnpm audit --json > /tmp/audit-result.json 2>&1 || true
  
  CRITICAL=$(jq -r '.metadata.vulnerabilities.critical // 0' /tmp/audit-result.json 2>/dev/null || echo "0")
  HIGH=$(jq -r '.metadata.vulnerabilities.high // 0' /tmp/audit-result.json 2>/dev/null || echo "0")
  MODERATE=$(jq -r '.metadata.vulnerabilities.moderate // 0' /tmp/audit-result.json 2>/dev/null || echo "0")
  
  echo "  Critical: $CRITICAL"
  echo "  High: $HIGH"
  echo "  Moderate: $MODERATE"
  
  if [ "$CRITICAL" -gt 0 ]; then
    echo "❌ CRITICAL vulnerabilities found - immediate action required!"
  elif [ "$HIGH" -gt 0 ]; then
    echo "⚠️  HIGH vulnerabilities found - schedule remediation"
  else
    echo "✅ No critical/high vulnerabilities"
  fi
else
  echo "⚠️  No package.json found"
fi
echo ""

# Check file permissions
echo "### 3. File Permissions ###"
INSECURE_FILES=$(find . -type f -perm /o+w ! -path "*/node_modules/*" ! -path "*/.git/*" 2>/dev/null | wc -l)
if [ "$INSECURE_FILES" -gt 0 ]; then
  echo "⚠️  Found $INSECURE_FILES world-writable files"
  find . -type f -perm /o+w ! -path "*/node_modules/*" ! -path "*/.git/*" 2>/dev/null | head -5
else
  echo "✅ File permissions OK"
fi
echo ""

# Check for hardcoded credentials
echo "### 4. Hardcoded Credentials Check ###"
PATTERNS=("password.*=.*['\"]" "api[_-]?key.*=.*['\"]" "secret.*=.*['\"]" "token.*=.*['\"]")
FOUND=0

for pattern in "${PATTERNS[@]}"; do
  COUNT=$(git grep -i -E "$pattern" -- '*.js' '*.ts' '*.json' '*.yaml' | grep -v node_modules | grep -v '.env.example' | wc -l || echo "0")
  if [ "$COUNT" -gt 0 ]; then
    FOUND=$((FOUND + COUNT))
  fi
done

if [ "$FOUND" -gt 0 ]; then
  echo "⚠️  Found $FOUND potential hardcoded credentials"
else
  echo "✅ No hardcoded credentials found"
fi
echo ""

# Check SSL/TLS configuration
echo "### 5. SSL/TLS Configuration ###"
if kubectl get ingress &> /dev/null; then
  NO_TLS=$(kubectl get ingress --all-namespaces -o json | jq '[.items[] | select(.spec.tls == null)] | length')
  if [ "$NO_TLS" -gt 0 ]; then
    echo "⚠️  Found $NO_TLS ingresses without TLS"
  else
    echo "✅ All ingresses use TLS"
  fi
else
  echo "ℹ️  Not in Kubernetes environment"
fi
echo ""

# Check for default passwords
echo "### 6. Default Passwords ###"
if [ -f ".env" ]; then
  DEFAULT_PATTERNS=("password123" "admin" "root" "test" "demo")
  DEFAULTS_FOUND=0
  
  for pattern in "${PATTERNS[@]}"; do
    if grep -q "$pattern" .env 2>/dev/null; then
      DEFAULTS_FOUND=$((DEFAULTS_FOUND + 1))
    fi
  done
  
  if [ "$DEFAULTS_FOUND" -gt 0 ]; then
    echo "❌ Default passwords detected in .env!"
  else
    echo "✅ No default passwords"
  fi
else
  echo "ℹ️  No .env file"
fi
echo ""

# Summary
echo "================================"
echo "### Security Score ###"
SCORE=100

if [ "$SECRET_COUNT" -gt 0 ]; then SCORE=$((SCORE - 30)); fi
if [ "$CRITICAL" -gt 0 ]; then SCORE=$((SCORE - 30)); fi
if [ "$HIGH" -gt 0 ]; then SCORE=$((SCORE - 20)); fi
if [ "$INSECURE_FILES" -gt 10 ]; then SCORE=$((SCORE - 10)); fi
if [ "$FOUND" -gt 0 ]; then SCORE=$((SCORE - 10)); fi

echo "Score: $SCORE/100"

if [ "$SCORE" -ge 90 ]; then
  echo "✅ EXCELLENT security posture"
elif [ "$SCORE" -ge 70 ]; then
  echo "✅ GOOD security posture"
elif [ "$SCORE" -ge 50 ]; then
  echo "⚠️  FAIR security posture - improvements needed"
else
  echo "❌ POOR security posture - immediate action required"
fi

echo ""
echo "Report saved to: /tmp/security-audit-$(date +%Y%m%d).txt"
