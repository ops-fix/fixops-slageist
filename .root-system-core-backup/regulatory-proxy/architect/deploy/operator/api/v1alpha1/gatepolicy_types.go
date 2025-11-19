package v1alpha1

import (
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
)

// GatePolicySpec defines the desired state of GatePolicy
type GatePolicySpec struct {
	// Targets is the list of resource selectors this policy applies to
	// +kubebuilder:validation:Required
	Targets []string `json:"targets,omitempty"`

	// Policies is the list of policy names that need to pass
	// +kubebuilder:validation:Required
	Policies []string `json:"policies,omitempty"`

	// Enforce determines if violations should block (true) or just alert (false)
	// +kubebuilder:default=true
	Enforce bool `json:"enforce,omitempty"`

	// Timeout specifies how long to wait for policy evaluation
	// +kubebuilder:default="30s"
	Timeout string `json:"timeout,omitempty"`

	// FailureAction determines what action to take on policy failure
	// +kubebuilder:validation:Enum=block;alert;log
	// +kubebuilder:default=block
	FailureAction string `json:"failureAction,omitempty"`
}

// GatePolicyStatus defines the observed state of GatePolicy
type GatePolicyStatus struct {
	// LastRun is the timestamp of the last policy evaluation
	LastRun metav1.Time `json:"lastRun,omitempty"`

	// Passed indicates if the last evaluation passed all policies
	Passed bool `json:"passed,omitempty"`

	// Messages contains human-readable messages about policy evaluation
	Messages []string `json:"messages,omitempty"`

	// ViolationCount is the number of policy violations detected
	ViolationCount int `json:"violationCount,omitempty"`

	// Phase represents the current phase of the GatePolicy
	// +kubebuilder:validation:Enum=Pending;Active;Failed;Suspended
	Phase string `json:"phase,omitempty"`

	// Conditions represent the latest available observations of the GatePolicy's state
	Conditions []metav1.Condition `json:"conditions,omitempty"`
}

// +kubebuilder:object:root=true
// +kubebuilder:subresource:status
// +kubebuilder:resource:scope=Cluster
// +kubebuilder:printcolumn:name="Enforce",type=boolean,JSONPath=`.spec.enforce`
// +kubebuilder:printcolumn:name="Passed",type=boolean,JSONPath=`.status.passed`
// +kubebuilder:printcolumn:name="Violations",type=integer,JSONPath=`.status.violationCount`
// +kubebuilder:printcolumn:name="Phase",type=string,JSONPath=`.status.phase`
// +kubebuilder:printcolumn:name="Age",type=date,JSONPath=`.metadata.creationTimestamp`

// GatePolicy is the Schema for the gatepolicies API
type GatePolicy struct {
	metav1.TypeMeta   `json:",inline"`
	metav1.ObjectMeta `json:"metadata,omitempty"`

	Spec   GatePolicySpec   `json:"spec,omitempty"`
	Status GatePolicyStatus `json:"status,omitempty"`
}

// +kubebuilder:object:root=true

// GatePolicyList contains a list of GatePolicy
type GatePolicyList struct {
	metav1.TypeMeta `json:",inline"`
	metav1.ListMeta `json:"metadata,omitempty"`
	Items           []GatePolicy `json:"items"`
}

func init() {
	SchemeBuilder.Register(&GatePolicy{}, &GatePolicyList{})
}
