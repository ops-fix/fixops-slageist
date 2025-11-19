package v1alpha1

import (
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
)

// MetricSource defines the source of fitness metrics
type MetricSource struct {
	// Type of the metric source (prometheus, cloudwatch, datadog, custom)
	// +kubebuilder:validation:Enum=prometheus;cloudwatch;datadog;custom
	Type string `json:"type"`

	// Query is the metric query string
	Query string `json:"query,omitempty"`

	// Endpoint is the metric source endpoint URL
	Endpoint string `json:"endpoint,omitempty"`
}

// FitnessMetric defines a single fitness metric
type FitnessMetric struct {
	// Name of the metric
	Name string `json:"name"`

	// Type of the metric (performance, reliability, security, cost, quality)
	// +kubebuilder:validation:Enum=performance;reliability;security;cost;quality
	Type string `json:"type"`

	// Weight of this metric in the overall fitness score (0.0 to 1.0)
	// +kubebuilder:validation:Minimum=0
	// +kubebuilder:validation:Maximum=1
	Weight float64 `json:"weight"`

	// Source defines where to fetch this metric from
	Source MetricSource `json:"source,omitempty"`

	// Aggregation method (avg, sum, min, max, p95, p99)
	// +kubebuilder:validation:Enum=avg;sum;min;max;p95;p99
	Aggregation string `json:"aggregation,omitempty"`
}

// FitnessThresholds defines the fitness score thresholds
type FitnessThresholds struct {
	// Healthy threshold (fitness score above this is healthy)
	// +kubebuilder:validation:Minimum=0
	// +kubebuilder:validation:Maximum=1
	Healthy float64 `json:"healthy"`

	// Degraded threshold (fitness score above this but below healthy is degraded)
	// +kubebuilder:validation:Minimum=0
	// +kubebuilder:validation:Maximum=1
	Degraded float64 `json:"degraded"`

	// Unhealthy threshold (fitness score below this is unhealthy)
	// +kubebuilder:validation:Minimum=0
	// +kubebuilder:validation:Maximum=1
	Unhealthy float64 `json:"unhealthy"`
}

// FitnessActions defines actions to take based on fitness status
type FitnessActions struct {
	// OnDegraded actions when fitness is degraded
	OnDegraded []string `json:"onDegraded,omitempty"`

	// OnUnhealthy actions when fitness is unhealthy
	OnUnhealthy []string `json:"onUnhealthy,omitempty"`
}

// FitnessProfileSpec defines the desired state of FitnessProfile
type FitnessProfileSpec struct {
	// Metrics is the list of fitness metrics to evaluate
	// +kubebuilder:validation:Required
	// +kubebuilder:validation:MinItems=1
	Metrics []FitnessMetric `json:"metrics"`

	// Thresholds define the fitness score thresholds
	// +kubebuilder:validation:Required
	Thresholds FitnessThresholds `json:"thresholds"`

	// Actions define what actions to take based on fitness status
	Actions FitnessActions `json:"actions,omitempty"`

	// EvaluationInterval is how often to evaluate fitness
	// +kubebuilder:default="30s"
	EvaluationInterval string `json:"evaluationInterval,omitempty"`
}

// FitnessProfileStatus defines the observed state of FitnessProfile
type FitnessProfileStatus struct {
	// CurrentScore is the current fitness score (0.0 to 1.0)
	CurrentScore float64 `json:"currentScore,omitempty"`

	// Status is the current fitness status
	// +kubebuilder:validation:Enum=healthy;degraded;unhealthy;unknown
	Status string `json:"status,omitempty"`

	// LastEvaluated is the timestamp of the last fitness evaluation
	LastEvaluated metav1.Time `json:"lastEvaluated,omitempty"`

	// MetricValues contains the current values of all metrics
	MetricValues map[string]float64 `json:"metricValues,omitempty"`

	// Conditions represent the latest available observations
	Conditions []metav1.Condition `json:"conditions,omitempty"`
}

// +kubebuilder:object:root=true
// +kubebuilder:subresource:status
// +kubebuilder:resource:scope=Namespaced
// +kubebuilder:printcolumn:name="Score",type=string,JSONPath=`.status.currentScore`
// +kubebuilder:printcolumn:name="Status",type=string,JSONPath=`.status.status`
// +kubebuilder:printcolumn:name="Last Evaluated",type=date,JSONPath=`.status.lastEvaluated`
// +kubebuilder:printcolumn:name="Age",type=date,JSONPath=`.metadata.creationTimestamp`

// FitnessProfile is the Schema for the fitnessprofiles API
type FitnessProfile struct {
	metav1.TypeMeta   `json:",inline"`
	metav1.ObjectMeta `json:"metadata,omitempty"`

	Spec   FitnessProfileSpec   `json:"spec,omitempty"`
	Status FitnessProfileStatus `json:"status,omitempty"`
}

// +kubebuilder:object:root=true

// FitnessProfileList contains a list of FitnessProfile
type FitnessProfileList struct {
	metav1.TypeMeta `json:",inline"`
	metav1.ListMeta `json:"metadata,omitempty"`
	Items           []FitnessProfile `json:"items"`
}

func init() {
	SchemeBuilder.Register(&FitnessProfile{}, &FitnessProfileList{})
}
