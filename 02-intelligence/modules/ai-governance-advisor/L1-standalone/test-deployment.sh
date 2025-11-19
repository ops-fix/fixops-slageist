#!/bin/bash
set -e

echo "================================================"
echo "  AI Governance Advisor - Deployment Test"
echo "================================================"
echo ""

API_URL="http://localhost:8080"
WEB_URL="http://localhost:3000"

# Test 1: Health checks
echo "Test 1: Health Checks"
echo "---"

if curl -sf "${API_URL}/health" > /dev/null; then
    echo "✓ API health check passed"
else
    echo "❌ API health check failed"
    exit 1
fi

if curl -sf "${WEB_URL}/health" > /dev/null; then
    echo "✓ Web dashboard health check passed"
else
    echo "❌ Web dashboard health check failed"
    exit 1
fi

echo ""

# Test 2: Get recommendation
echo "Test 2: AI Recommendation"
echo "---"

RESPONSE=$(curl -s -X POST "${API_URL}/api/v1/advisor/recommend" \
  -H "Content-Type: application/json" \
  -d '{
    "context": {
      "event_type": "pull_request",
      "repository": "test/repo",
      "pull_request_number": 1,
      "changes": []
    }
  }')

if echo "$RESPONSE" | grep -q "decision_id"; then
    echo "✓ Recommendation endpoint working"
    DECISION_ID=$(echo "$RESPONSE" | grep -o '"decision_id":"[^"]*' | cut -d'"' -f4)
    echo "  Decision ID: $DECISION_ID"
else
    echo "❌ Recommendation endpoint failed"
    echo "Response: $RESPONSE"
    exit 1
fi

echo ""

# Test 3: Risk assessment
echo "Test 3: Risk Assessment"
echo "---"

RESPONSE=$(curl -s -X POST "${API_URL}/api/v1/advisor/assess-risk" \
  -H "Content-Type: application/json" \
  -d '{
    "changes": [],
    "context": {},
    "scope": "full"
  }')

if echo "$RESPONSE" | grep -q "risk_score"; then
    echo "✓ Risk assessment endpoint working"
    RISK_SCORE=$(echo "$RESPONSE" | grep -o '"risk_score":[0-9.]*' | cut -d':' -f2)
    echo "  Risk Score: $RISK_SCORE"
else
    echo "❌ Risk assessment endpoint failed"
    echo "Response: $RESPONSE"
    exit 1
fi

echo ""

# Test 4: Remediation plan
echo "Test 4: Remediation Planning"
echo "---"

RESPONSE=$(curl -s -X POST "${API_URL}/api/v1/advisor/plan-remediation" \
  -H "Content-Type: application/json" \
  -d '{
    "issue": {
      "type": "security",
      "description": "Test issue"
    },
    "context": {},
    "constraints": {}
  }')

if echo "$RESPONSE" | grep -q "plan_id"; then
    echo "✓ Remediation planning endpoint working"
    PLAN_ID=$(echo "$RESPONSE" | grep -o '"plan_id":"[^"]*' | cut -d'"' -f4)
    echo "  Plan ID: $PLAN_ID"
else
    echo "❌ Remediation planning endpoint failed"
    echo "Response: $RESPONSE"
    exit 1
fi

echo ""

# Test 5: List decisions
echo "Test 5: List Decisions"
echo "---"

RESPONSE=$(curl -s "${API_URL}/api/v1/decisions")

if echo "$RESPONSE" | grep -q "decisions"; then
    echo "✓ List decisions endpoint working"
    DECISION_COUNT=$(echo "$RESPONSE" | grep -o '"decision_id"' | wc -l)
    echo "  Found $DECISION_COUNT decision(s)"
else
    echo "❌ List decisions endpoint failed"
    echo "Response: $RESPONSE"
    exit 1
fi

echo ""

# Test 6: Dashboard metrics
echo "Test 6: Dashboard Metrics"
echo "---"

RESPONSE=$(curl -s "${API_URL}/api/v1/metrics/dashboard")

if echo "$RESPONSE" | grep -q "total_decisions"; then
    echo "✓ Dashboard metrics endpoint working"
    TOTAL=$(echo "$RESPONSE" | grep -o '"total_decisions":[0-9]*' | cut -d':' -f2)
    echo "  Total Decisions: $TOTAL"
else
    echo "❌ Dashboard metrics endpoint failed"
    echo "Response: $RESPONSE"
    exit 1
fi

echo ""

# Test 7: Database connectivity
echo "Test 7: Database Connectivity"
echo "---"

if docker-compose exec -T postgres psql -U advisor -d ai_governance -c "SELECT COUNT(*) FROM decisions;" > /dev/null 2>&1; then
    echo "✓ Database is accessible and has decisions table"
else
    echo "❌ Database connectivity failed"
    exit 1
fi

echo ""

# Test 8: Prometheus metrics
echo "Test 8: Prometheus Metrics"
echo "---"

if curl -sf "${API_URL}/metrics" | grep -q "go_goroutines"; then
    echo "✓ Prometheus metrics exposed"
else
    echo "❌ Prometheus metrics not available"
    exit 1
fi

echo ""
echo "================================================"
echo "  All Tests Passed! ✓"
echo "================================================"
echo ""
echo "Deployment is fully functional and ready to use."
echo ""
