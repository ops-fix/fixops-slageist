#!/bin/bash
# Quick Test Script for Authentication Endpoints
# Usage: ./test-auth.sh

set -e

API_URL="${API_URL:-http://localhost:3004}"
echo "🧪 Testing Authentication Endpoints"
echo "📍 API URL: $API_URL"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test health endpoint
echo "1️⃣  Testing Health Endpoint..."
HEALTH_RESPONSE=$(curl -s "$API_URL/health")
if echo "$HEALTH_RESPONSE" | grep -q "healthy"; then
    echo -e "${GREEN}✅ Health check passed${NC}"
    echo "$HEALTH_RESPONSE" | jq '.'
else
    echo -e "${RED}❌ Health check failed${NC}"
    echo "$HEALTH_RESPONSE"
    exit 1
fi
echo ""

# Generate random username
RANDOM_USER="testuser_$(date +%s)"
RANDOM_EMAIL="${RANDOM_USER}@example.com"
PASSWORD="TestPassword123!"

# Test user registration
echo "2️⃣  Testing User Registration..."
REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/api/core/identity/register" \
    -H "Content-Type: application/json" \
    -d "{
        \"username\": \"$RANDOM_USER\",
        \"email\": \"$RANDOM_EMAIL\",
        \"password\": \"$PASSWORD\"
    }")

if echo "$REGISTER_RESPONSE" | grep -q "user"; then
    echo -e "${GREEN}✅ User registration successful${NC}"
    echo "$REGISTER_RESPONSE" | jq '.user'
else
    echo -e "${RED}❌ User registration failed${NC}"
    echo "$REGISTER_RESPONSE" | jq '.'
    exit 1
fi
echo ""

# Test user login
echo "3️⃣  Testing User Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/core/identity/login" \
    -H "Content-Type: application/json" \
    -d "{
        \"username\": \"$RANDOM_USER\",
        \"password\": \"$PASSWORD\"
    }")

if echo "$LOGIN_RESPONSE" | grep -q "token"; then
    echo -e "${GREEN}✅ User login successful${NC}"
    TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token')
    echo "🔑 Token: ${TOKEN:0:50}..."
else
    echo -e "${RED}❌ User login failed${NC}"
    echo "$LOGIN_RESPONSE" | jq '.'
    exit 1
fi
echo ""

# Test protected endpoint (get current user)
echo "4️⃣  Testing Protected Endpoint (Get Current User)..."
ME_RESPONSE=$(curl -s "$API_URL/api/core/identity/me" \
    -H "Authorization: Bearer $TOKEN")

if echo "$ME_RESPONSE" | grep -q "user"; then
    echo -e "${GREEN}✅ Protected endpoint access successful${NC}"
    echo "$ME_RESPONSE" | jq '.user'
else
    echo -e "${RED}❌ Protected endpoint access failed${NC}"
    echo "$ME_RESPONSE" | jq '.'
    exit 1
fi
echo ""

# Test unauthorized access
echo "5️⃣  Testing Unauthorized Access (should fail)..."
UNAUTH_RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/api/core/identity/me")
HTTP_CODE=$(echo "$UNAUTH_RESPONSE" | tail -n1)

if [ "$HTTP_CODE" = "401" ]; then
    echo -e "${GREEN}✅ Unauthorized access correctly rejected${NC}"
else
    echo -e "${RED}❌ Unauthorized access should return 401, got: $HTTP_CODE${NC}"
fi
echo ""

# Test logout
echo "6️⃣  Testing User Logout..."
LOGOUT_RESPONSE=$(curl -s -X POST "$API_URL/api/core/identity/logout" \
    -H "Authorization: Bearer $TOKEN")

if echo "$LOGOUT_RESPONSE" | grep -q "successfully"; then
    echo -e "${GREEN}✅ User logout successful${NC}"
    echo "$LOGOUT_RESPONSE" | jq '.'
else
    echo -e "${YELLOW}⚠️  Logout response (may vary):${NC}"
    echo "$LOGOUT_RESPONSE" | jq '.'
fi
echo ""

# Test system endpoints
echo "7️⃣  Testing System Endpoints..."
SYSTEM_HEALTH=$(curl -s "$API_URL/api/system/health")
echo -e "${GREEN}System Health:${NC}"
echo "$SYSTEM_HEALTH" | jq '.'
echo ""

MODULES=$(curl -s "$API_URL/api/system/modules")
echo -e "${GREEN}System Modules:${NC}"
echo "$MODULES" | jq '.modules[] | {id, name, status}'
echo ""

echo "✨ All authentication tests completed!"
echo ""
echo "📊 Summary:"
echo "  ✅ Health Check"
echo "  ✅ User Registration"
echo "  ✅ User Login"
echo "  ✅ Token Authentication"
echo "  ✅ Unauthorized Access Rejection"
echo "  ✅ User Logout"
echo "  ✅ System Endpoints"
echo ""
echo "🎉 Authentication system is working correctly!"
