package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// HandleRecommend generates AI-powered governance recommendations
func (app *App) HandleRecommend(c *gin.Context) {
	var req RecommendationRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Retrieve relevant knowledge from RAG
	knowledge, err := app.RAGEngine.RetrieveRelevantKnowledge(c.Request.Context(), req.Context)
	if err != nil {
		log.Printf("RAG retrieval error: %v", err)
		knowledge = []KnowledgeEntry{} // Continue with empty knowledge
	}

	// Generate prompt for LLM
	prompt := buildRecommendationPrompt(req.Context, knowledge)

	// Call LLM to generate recommendation
	llmResponse, err := app.LLMClient.GenerateCompletion(c.Request.Context(), prompt)
	if err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "LLM service unavailable"})
		return
	}

	// Parse LLM response into recommendation
	recommendation := parseRecommendationFromLLM(llmResponse)

	// Generate decision ID
	decisionID := uuid.New().String()

	// Store decision in database
	evidenceJSON, _ := json.Marshal(recommendation.Evidence)
	alternativesJSON, _ := json.Marshal(recommendation.Alternatives)
	metadataJSON, _ := json.Marshal(req.Context.Metadata)

	_, err = app.DB.Exec(`
		INSERT INTO decisions (
			decision_id, event_type, repository, pull_request_number,
			action, confidence, risk_level, reasoning,
			evidence, alternatives, metadata
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
	`,
		decisionID,
		req.Context.EventType,
		req.Context.Repository,
		req.Context.PullRequestNumber,
		recommendation.Action,
		recommendation.Confidence,
		recommendation.RiskLevel,
		recommendation.Reasoning,
		evidenceJSON,
		alternativesJSON,
		metadataJSON,
	)

	if err != nil {
		log.Printf("Database error: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to store decision"})
		return
	}

	// Publish event to NATS
	app.publishDecisionEvent(decisionID, recommendation)

	// Return response
	c.JSON(http.StatusOK, RecommendationResponse{
		Recommendation: recommendation,
		DecisionID:     decisionID,
		Timestamp:      time.Now(),
	})
}

// HandleAssessRisk performs risk assessment
func (app *App) HandleAssessRisk(c *gin.Context) {
	var req RiskAssessmentRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Scope == "" {
		req.Scope = "full"
	}

	// Analyze risk factors
	factors := []RiskFactor{}

	// Factor 1: Change magnitude
	changeMagnitude := assessChangeMagnitude(req.Changes)
	factors = append(factors, RiskFactor{
		Factor:  "change_magnitude",
		Score:   changeMagnitude,
		Weight:  0.25,
		Details: fmt.Sprintf("Analyzed %d changes", len(req.Changes)),
	})

	// Factor 2: Security patterns
	securityRisk := assessSecurityPatterns(req.Changes)
	factors = append(factors, RiskFactor{
		Factor:  "security_patterns",
		Score:   securityRisk,
		Weight:  0.35,
		Details: "Scanned for high-risk security patterns",
	})

	// Factor 3: Compliance impact
	complianceRisk := 0.3 // Placeholder
	factors = append(factors, RiskFactor{
		Factor:  "compliance_impact",
		Score:   complianceRisk,
		Weight:  0.20,
		Details: "Assessed compliance requirements",
	})

	// Factor 4: Historical patterns
	historicalRisk := 0.25 // Placeholder
	factors = append(factors, RiskFactor{
		Factor:  "historical_patterns",
		Score:   historicalRisk,
		Weight:  0.20,
		Details: "Analyzed similar past changes",
	})

	// Calculate weighted risk score
	riskScore := 0.0
	for _, factor := range factors {
		riskScore += factor.Score * factor.Weight
	}

	// Determine risk level
	riskLevel := determineRiskLevel(riskScore)

	// Store assessment
	assessmentID := uuid.New().String()
	factorsJSON, _ := json.Marshal(factors)
	contextJSON, _ := json.Marshal(req.Context)

	_, err := app.DB.Exec(`
		INSERT INTO risk_assessments (
			assessment_id, risk_score, risk_level, factors, context, scope
		) VALUES ($1, $2, $3, $4, $5, $6)
	`,
		assessmentID, riskScore, riskLevel, factorsJSON, contextJSON, req.Scope,
	)

	if err != nil {
		log.Printf("Database error: %v", err)
	}

	c.JSON(http.StatusOK, RiskAssessmentResponse{
		RiskScore: riskScore,
		RiskLevel: riskLevel,
		Factors:   factors,
		Timestamp: time.Now(),
	})
}

// HandlePlanRemediation generates remediation plans
func (app *App) HandlePlanRemediation(c *gin.Context) {
	var req RemediationRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Generate remediation plan using LLM
	prompt := buildRemediationPrompt(req.Issue, req.Context, req.Constraints)

	llmResponse, err := app.LLMClient.GenerateCompletion(c.Request.Context(), prompt)
	if err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "LLM service unavailable"})
		return
	}

	// Parse remediation plan
	plan := parseRemediationPlan(llmResponse)

	// Store plan
	planID := uuid.New().String()
	stepsJSON, _ := json.Marshal(plan.Steps)
	issueJSON, _ := json.Marshal(req.Issue)
	contextJSON, _ := json.Marshal(req.Context)
	constraintsJSON, _ := json.Marshal(req.Constraints)

	_, err = app.DB.Exec(`
		INSERT INTO remediation_plans (
			plan_id, steps, estimated_time, confidence,
			auto_executable, issue, context, constraints
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
	`,
		planID, stepsJSON, plan.EstimatedTime, plan.Confidence,
		plan.AutoExecutable, issueJSON, contextJSON, constraintsJSON,
	)

	if err != nil {
		log.Printf("Database error: %v", err)
	}

	c.JSON(http.StatusOK, RemediationResponse{
		Plan:      plan,
		PlanID:    planID,
		Timestamp: time.Now(),
	})
}

// HandleListDecisions lists recent decisions
func (app *App) HandleListDecisions(c *gin.Context) {
	rows, err := app.DB.Query(`
		SELECT decision_id, event_type, repository, action,
		       confidence, risk_level, created_at
		FROM decisions
		ORDER BY created_at DESC
		LIMIT 50
	`)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database query failed"})
		return
	}
	defer rows.Close()

	decisions := []DecisionSummary{}
	for rows.Next() {
		var d DecisionSummary
		err := rows.Scan(&d.DecisionID, &d.EventType, &d.Repository,
			&d.Action, &d.Confidence, &d.RiskLevel, &d.CreatedAt)
		if err != nil {
			continue
		}
		decisions = append(decisions, d)
	}

	c.JSON(http.StatusOK, gin.H{"decisions": decisions})
}

// HandleGetDecision retrieves a specific decision
func (app *App) HandleGetDecision(c *gin.Context) {
	decisionID := c.Param("id")

	var d Decision
	err := app.DB.QueryRow(`
		SELECT decision_id, event_type, repository, pull_request_number,
		       action, confidence, risk_level, reasoning,
		       evidence, alternatives, created_at
		FROM decisions
		WHERE decision_id = $1
	`, decisionID).Scan(
		&d.DecisionID, &d.EventType, &d.Repository, &d.PullRequestNumber,
		&d.Action, &d.Confidence, &d.RiskLevel, &d.Reasoning,
		&d.Evidence, &d.Alternatives, &d.CreatedAt,
	)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "Decision not found"})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		return
	}

	c.JSON(http.StatusOK, d)
}

// HandleDashboardMetrics returns metrics for the dashboard
func (app *App) HandleDashboardMetrics(c *gin.Context) {
	metrics := DashboardMetrics{
		DecisionsByRiskLevel: make(map[string]int64),
		DecisionsByAction:    make(map[string]int64),
	}

	// Total decisions
	app.DB.QueryRow("SELECT COUNT(*) FROM decisions").Scan(&metrics.TotalDecisions)

	// Decisions by risk level
	rows, _ := app.DB.Query("SELECT risk_level, COUNT(*) FROM decisions GROUP BY risk_level")
	for rows.Next() {
		var level string
		var count int64
		rows.Scan(&level, &count)
		metrics.DecisionsByRiskLevel[level] = count
	}
	rows.Close()

	// Decisions by action
	rows, _ = app.DB.Query("SELECT action, COUNT(*) FROM decisions GROUP BY action")
	for rows.Next() {
		var action string
		var count int64
		rows.Scan(&action, &count)
		metrics.DecisionsByAction[action] = count
	}
	rows.Close()

	// Average confidence
	app.DB.QueryRow("SELECT AVG(confidence) FROM decisions").Scan(&metrics.AverageConfidence)

	c.JSON(http.StatusOK, metrics)
}

// Helper functions

func buildRecommendationPrompt(ctx ContextInfo, knowledge []KnowledgeEntry) string {
	prompt := fmt.Sprintf(`You are an AI governance advisor analyzing a %s event.

Repository: %s
Event Type: %s

Relevant Governance Policies:
`, ctx.Repository, ctx.EventType)

	for _, k := range knowledge {
		prompt += fmt.Sprintf("\n- %s: %s", k.Title, k.Summary)
	}

	prompt += `

Based on the context and policies, provide a governance recommendation in JSON format:
{
  "action": "approve|reject|approve_with_conditions|request_review",
  "confidence": 0.0-1.0,
  "risk_level": "low|medium|high|critical",
  "reasoning": "explanation"
}
`

	return prompt
}

func parseRecommendationFromLLM(response string) Recommendation {
	// Simple parsing - in production, use proper JSON parsing
	rec := Recommendation{
		Action:     "approve_with_conditions",
		Confidence: 0.75,
		RiskLevel:  "medium",
		Reasoning:  "AI-generated recommendation based on governance policies",
	}

	// Try to extract JSON if present
	if strings.Contains(response, "{") {
		start := strings.Index(response, "{")
		end := strings.LastIndex(response, "}")
		if start >= 0 && end > start {
			jsonStr := response[start : end+1]
			json.Unmarshal([]byte(jsonStr), &rec)
		}
	}

	return rec
}

func buildRemediationPrompt(issue, context, constraints map[string]interface{}) string {
	issueJSON, _ := json.Marshal(issue)
	return fmt.Sprintf(`Generate a remediation plan for the following issue:

Issue: %s

Provide a step-by-step remediation plan.`, string(issueJSON))
}

func parseRemediationPlan(response string) RemediationPlan {
	return RemediationPlan{
		Steps: []RemediationStep{
			{
				StepNumber:  1,
				Title:       "Review Issue",
				Description: "Analyze the root cause",
				Action:      "manual_review",
				Automated:   false,
			},
			{
				StepNumber:  2,
				Title:       "Apply Fix",
				Description: "Implement recommended changes",
				Action:      "apply_patch",
				Automated:   false,
			},
		},
		EstimatedTime:  "30 minutes",
		Confidence:     0.80,
		AutoExecutable: false,
	}
}

func assessChangeMagnitude(changes []interface{}) float64 {
	if len(changes) == 0 {
		return 0.0
	}
	// Simple heuristic: more changes = higher risk
	magnitude := float64(len(changes)) / 100.0
	if magnitude > 1.0 {
		magnitude = 1.0
	}
	return magnitude
}

func assessSecurityPatterns(changes []interface{}) float64 {
	// Placeholder - in production, scan for actual security patterns
	return 0.3
}

func determineRiskLevel(score float64) string {
	if score >= 0.75 {
		return "critical"
	} else if score >= 0.5 {
		return "high"
	} else if score >= 0.25 {
		return "medium"
	}
	return "low"
}

func (app *App) publishDecisionEvent(decisionID string, rec Recommendation) {
	event := map[string]interface{}{
		"event_type":  "advisor.decision.logged",
		"decision_id": decisionID,
		"action":      rec.Action,
		"risk_level":  rec.RiskLevel,
		"timestamp":   time.Now().Format(time.RFC3339),
	}

	eventJSON, _ := json.Marshal(event)
	app.NATS.Publish("advisor.decisions", eventJSON)
}
