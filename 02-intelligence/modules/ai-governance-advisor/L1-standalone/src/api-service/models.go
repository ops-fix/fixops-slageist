package main

import (
	"encoding/json"
	"time"
)

// Request types
type RecommendationRequest struct {
	Context ContextInfo `json:"context" binding:"required"`
}

type ContextInfo struct {
	EventType         string                 `json:"event_type" binding:"required"`
	Repository        string                 `json:"repository"`
	PullRequestNumber int                    `json:"pull_request_number"`
	Changes           []interface{}          `json:"changes"`
	Metadata          map[string]interface{} `json:"metadata"`
}

type RiskAssessmentRequest struct {
	Changes []interface{}          `json:"changes"`
	Context map[string]interface{} `json:"context"`
	Scope   string                 `json:"scope"` // full, security_only, compliance_only
}

type RemediationRequest struct {
	Issue       map[string]interface{} `json:"issue"`
	Context     map[string]interface{} `json:"context"`
	Constraints map[string]interface{} `json:"constraints"`
}

// Response types
type RecommendationResponse struct {
	Recommendation Recommendation `json:"recommendation"`
	DecisionID     string         `json:"decision_id"`
	Timestamp      time.Time      `json:"timestamp"`
}

type Recommendation struct {
	Action       string                   `json:"action"`       // approve, reject, approve_with_conditions, request_review
	Confidence   float64                  `json:"confidence"`   // 0.0 - 1.0
	RiskLevel    string                   `json:"risk_level"`   // low, medium, high, critical
	Reasoning    string                   `json:"reasoning"`
	Evidence     []map[string]interface{} `json:"evidence,omitempty"`
	Alternatives []map[string]interface{} `json:"alternatives,omitempty"`
}

type RiskAssessmentResponse struct {
	RiskScore float64      `json:"risk_score"` // 0.0 - 1.0
	RiskLevel string       `json:"risk_level"` // low, medium, high, critical
	Factors   []RiskFactor `json:"factors"`
	Timestamp time.Time    `json:"timestamp"`
}

type RiskFactor struct {
	Factor  string  `json:"factor"`
	Score   float64 `json:"score"`
	Weight  float64 `json:"weight"`
	Details string  `json:"details"`
}

type RemediationResponse struct {
	Plan      RemediationPlan `json:"plan"`
	PlanID    string          `json:"plan_id"`
	Timestamp time.Time       `json:"timestamp"`
}

type RemediationPlan struct {
	Steps          []RemediationStep `json:"steps"`
	EstimatedTime  string            `json:"estimated_time"`
	Confidence     float64           `json:"confidence"`
	AutoExecutable bool              `json:"auto_executable"`
}

type RemediationStep struct {
	StepNumber  int                    `json:"step_number"`
	Title       string                 `json:"title"`
	Description string                 `json:"description"`
	Action      string                 `json:"action"`
	Automated   bool                   `json:"automated"`
	Details     map[string]interface{} `json:"details,omitempty"`
}

// Database models
type Decision struct {
	ID                string
	DecisionID        string
	EventType         string
	Repository        string
	PullRequestNumber int
	Action            string
	Confidence        float64
	RiskLevel         string
	Reasoning         string
	Evidence          json.RawMessage
	Alternatives      json.RawMessage
	CreatedAt         time.Time
	Metadata          json.RawMessage
}

type RiskAssessment struct {
	ID           string
	AssessmentID string
	RiskScore    float64
	RiskLevel    string
	Factors      json.RawMessage
	Context      json.RawMessage
	Scope        string
	CreatedAt    time.Time
}

type KnowledgeEntry struct {
	ID          string
	Title       string
	Content     string
	Summary     string
	Category    string
	Tags        []string
	Source      string
	EmbeddingID string
	CreatedAt   time.Time
}

// Dashboard metrics
type DashboardMetrics struct {
	TotalDecisions       int64                   `json:"total_decisions"`
	DecisionsByRiskLevel map[string]int64        `json:"decisions_by_risk_level"`
	DecisionsByAction    map[string]int64        `json:"decisions_by_action"`
	AverageConfidence    float64                 `json:"average_confidence"`
	RecentDecisions      []DecisionSummary       `json:"recent_decisions"`
	RiskTrend            []RiskTrendPoint        `json:"risk_trend"`
}

type DecisionSummary struct {
	DecisionID  string    `json:"decision_id"`
	EventType   string    `json:"event_type"`
	Repository  string    `json:"repository"`
	Action      string    `json:"action"`
	RiskLevel   string    `json:"risk_level"`
	Confidence  float64   `json:"confidence"`
	CreatedAt   time.Time `json:"created_at"`
}

type RiskTrendPoint struct {
	Date      string           `json:"date"`
	RiskLevel string           `json:"risk_level"`
	Count     int64            `json:"count"`
}
