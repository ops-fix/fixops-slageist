package controllers

import (
	"context"

	"k8s.io/apimachinery/pkg/runtime"
	ctrl "sigs.k8s.io/controller-runtime"
	"sigs.k8s.io/controller-runtime/pkg/client"
	"sigs.k8s.io/controller-runtime/pkg/log"

	architectv1alpha1 "github.com/root-gov-dev/regulatory-agency-proxy/architect/deploy/operator/api/v1alpha1"
)

// RiskProfileReconciler reconciles a RiskProfile object
type RiskProfileReconciler struct {
	client.Client
	Scheme *runtime.Scheme
}

//+kubebuilder:rbac:groups=architect.gov.dev,resources=riskprofiles,verbs=get;list;watch;create;update;patch;delete
//+kubebuilder:rbac:groups=architect.gov.dev,resources=riskprofiles/status,verbs=get;update;patch
//+kubebuilder:rbac:groups=architect.gov.dev,resources=riskprofiles/finalizers,verbs=update

// Reconcile is part of the main kubernetes reconciliation loop
func (r *RiskProfileReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
	log := log.FromContext(ctx)

	// Fetch the RiskProfile instance
	riskProfile := &architectv1alpha1.RiskProfile{}
	if err := r.Get(ctx, req.NamespacedName, riskProfile); err != nil {
		log.Error(err, "unable to fetch RiskProfile")
		return ctrl.Result{}, client.IgnoreNotFound(err)
	}

	// TODO: Implement risk assessment logic
	log.Info("Reconciling RiskProfile", "name", riskProfile.Name)

	// Update status
	// riskProfile.Status.CurrentRiskLevel = "low"
	// if err := r.Status().Update(ctx, riskProfile); err != nil {
	//     return ctrl.Result{}, err
	// }

	return ctrl.Result{}, nil
}

// SetupWithManager sets up the controller with the Manager.
func (r *RiskProfileReconciler) SetupWithManager(mgr ctrl.Manager) error {
	return ctrl.NewControllerManagedBy(mgr).
		For(&architectv1alpha1.RiskProfile{}).
		Complete(r)
}
