package controllers

import (
	"context"

	"k8s.io/apimachinery/pkg/runtime"
	ctrl "sigs.k8s.io/controller-runtime"
	"sigs.k8s.io/controller-runtime/pkg/client"
	"sigs.k8s.io/controller-runtime/pkg/log"

	architectv1alpha1 "github.com/root-gov-dev/regulatory-agency-proxy/architect/deploy/operator/api/v1alpha1"
)

// GatePolicyReconciler reconciles a GatePolicy object
type GatePolicyReconciler struct {
	client.Client
	Scheme *runtime.Scheme
}

//+kubebuilder:rbac:groups=architect.gov.dev,resources=gatepolicies,verbs=get;list;watch;create;update;patch;delete
//+kubebuilder:rbac:groups=architect.gov.dev,resources=gatepolicies/status,verbs=get;update;patch
//+kubebuilder:rbac:groups=architect.gov.dev,resources=gatepolicies/finalizers,verbs=update

// Reconcile is part of the main kubernetes reconciliation loop
func (r *GatePolicyReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
	log := log.FromContext(ctx)

	// Fetch the GatePolicy instance
	gatePolicy := &architectv1alpha1.GatePolicy{}
	if err := r.Get(ctx, req.NamespacedName, gatePolicy); err != nil {
		log.Error(err, "unable to fetch GatePolicy")
		return ctrl.Result{}, client.IgnoreNotFound(err)
	}

	// TODO: Implement gate policy evaluation logic
	log.Info("Reconciling GatePolicy", "name", gatePolicy.Name)

	// Update status
	// gatePolicy.Status.Phase = "Active"
	// if err := r.Status().Update(ctx, gatePolicy); err != nil {
	//     return ctrl.Result{}, err
	// }

	return ctrl.Result{}, nil
}

// SetupWithManager sets up the controller with the Manager.
func (r *GatePolicyReconciler) SetupWithManager(mgr ctrl.Manager) error {
	return ctrl.NewControllerManagedBy(mgr).
		For(&architectv1alpha1.GatePolicy{}).
		Complete(r)
}
