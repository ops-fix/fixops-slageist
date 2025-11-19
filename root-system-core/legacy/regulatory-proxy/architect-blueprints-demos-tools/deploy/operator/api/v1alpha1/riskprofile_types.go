package v1alpha1

import (
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
)

// RiskLevel defines the risk level and associated action
type RiskLevel struct {
	// Level is the risk level name
	// +kubebuilder:validation:Enum=low;medium;high;critical
	Level string `json:"level"`

	// Action to take for this risk level
	// +kubebuilder:validation:Enum=allow;alert;require-approval;block
	Action string `json:"action"`

	// Threshold is the risk score threshold for this level (0.0 to 1.0)
	// +kubebuilder:validation:Minimum=0
	// +kubebuilder:validation:Maximum=1
	Threshold float64 `json:"threshold,omitempty"`

	// AutoRemediate indicates if automatic remediation should be attempted
	AutoRemediate bool `json:"autoRemediate,omitempty"`

	// RemediationActions are the actions to take for auto-remediation
	RemediationActions []string `json:"remediationActions,omitempty"`
}

// RiskIndicator defines a risk indicator
type RiskIndicator struct {
	// Name of the risk indicator
	Name string `json:"name"`

	// Type of risk (security, compliance, performance, reliability, cost)
	// +kubebuilder:validation:Enum=security;compliance;performance;reliability;cost
	Type string `json:"type"`

	// Weight of this indicator in the overall risk score (0.0 to 1.0)
	// +kubebuilder:validation:Minimum=0
	// +kubebuilder:validation:Maximum=1
	Weight float64 `json:"weight"`

	// Source defines where to evaluate this indicator from
	Source string `json:"source,omitempty"`
}

// RiskProfileSpec defines the desired state of RiskProfile
type RiskProfileSpec struct {
	// Levels define the risk levels and their associated actions
	// +kubebuilder:validation:Required
	// +kubebuilder:validation:MinItems=1
	Levels []RiskLevel `json:"levels"`

	// Indicators are the risk indicators to evaluate
	Indicators []RiskIndicator `json:"indicators,omitempty"`

	// EvaluationInterval is how often to evaluate risk
	// +kubebuilder:default="5m"
	EvaluationInterval string `json:"evaluationInterval,omitempty"`

	// NotificationChannels are the channels to notify on high risk
	NotificationChannels []string `json:"notificationChannels,omitempty"`
}

// RiskAssessment represents a risk assessment result
type RiskAssessment struct {
	// Timestamp of the assessment
	Timestamp metav1.Time `json:"timestamp,omitempty"`

	// RiskScore is the calculated risk score (0.0 to 1.0)
	RiskScore float64 `json:"riskScore,omitempty"`

	// RiskLevel is the determined risk level
	RiskLevel string `json:"riskLevel,omitempty"`

	// Action is the action taken based on the risk level
	Action string `json:"action,omitempty"`

	// IndicatorScores contains the scores for each indicator
	IndicatorScores map[string]float64 `json:"indicatorScores,omitempty"`

	// Findings are the risk findings
	Findings []string `json:"findings,omitempty"`
}

// RiskProfileStatus defines the observed state of RiskProfile
type RiskProfileStatus struct {
	// CurrentRiskScore is the current risk score (0.0 to 1.0)
	CurrentRiskScore float64 `json:"currentRiskScore,omitempty"`

	// CurrentRiskLevel is the current risk level
	CurrentRiskLevel string `json:"currentRiskLevel,omitempty"`

	// LastAssessment is the most recent risk assessment
	LastAssessment *RiskAssessment `json:"lastAssessment,omitempty"`

	// AssessmentHistory contains recent risk assessments
	AssessmentHistory []RiskAssessment `json:"assessmentHistory,omitempty"`

	// Conditions represent the latest available observations
	Conditions []metav1.Condition `json:"conditions,omitempty"`
}

// +kubebuilder:object:root=true
// +kubebuilder:subresource:status
// +kubebuilder:resource:scope=Namespaced
// +kubebuilder:printcolumn:name="Risk Score",type=string,JSONPath=`.status.currentRiskScore`
// +kubebuilder:printcolumn:name="Risk Level",type=string,JSONPath=`.status.currentRiskLevel`
// +kubebuilder:printcolumn:name="Last Assessed",type=date,JSONPath=`.status.lastAssessment.timestamp`
// +kubebuilder:printcolumn:name="Age",type=date,JSONPath=`.metadata.creationTimestamp`

// RiskProfile is the Schema for the riskprofiles API
type RiskProfile struct {
	metav1.TypeMeta   `json:",inline"`
	metav1.ObjectMeta `json:"metadata,omitempty"`

	Spec   RiskProfileSpec   `json:"spec,omitempty"`
	Status RiskProfileStatus `json:"status,omitempty"`
}

// +kubebuilder:object:root=true

// RiskProfileList contains a list of RiskProfile
type RiskProfileList struct {
	metav1.TypeMeta `json:",inline"`
	metav1.ListMeta `json:"metadata,omitempty"`
	Items           []RiskProfile `json:"items"`
}

func init() {
	SchemeBuilder.Register(&RiskProfile{}, &RiskProfileList{})
}
