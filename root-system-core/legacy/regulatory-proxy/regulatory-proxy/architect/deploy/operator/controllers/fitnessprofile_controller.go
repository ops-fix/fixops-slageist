package controllers

import (
	"context"

	"k8s.io/apimachinery/pkg/runtime"
	ctrl "sigs.k8s.io/controller-runtime"
	"sigs.k8s.io/controller-runtime/pkg/client"
	"sigs.k8s.io/controller-runtime/pkg/log"

	architectv1alpha1 "github.com/root-gov-dev/regulatory-agency-proxy/architect/deploy/operator/api/v1alpha1"
)

// FitnessProfileReconciler reconciles a FitnessProfile object
type FitnessProfileReconciler struct {
	client.Client
	Scheme *runtime.Scheme
}

//+kubebuilder:rbac:groups=architect.gov.dev,resources=fitnessprofiles,verbs=get;list;watch;create;update;patch;delete
//+kubebuilder:rbac:groups=architect.gov.dev,resources=fitnessprofiles/status,verbs=get;update;patch
//+kubebuilder:rbac:groups=architect.gov.dev,resources=fitnessprofiles/finalizers,verbs=update

// Reconcile is part of the main kubernetes reconciliation loop
func (r *FitnessProfileReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
	log := log.FromContext(ctx)

	// Fetch the FitnessProfile instance
	fitnessProfile := &architectv1alpha1.FitnessProfile{}
	if err := r.Get(ctx, req.NamespacedName, fitnessProfile); err != nil {
		log.Error(err, "unable to fetch FitnessProfile")
		return ctrl.Result{}, client.IgnoreNotFound(err)
	}

	// TODO: Implement fitness evaluation logic
	log.Info("Reconciling FitnessProfile", "name", fitnessProfile.Name)

	// Update status
	// fitnessProfile.Status.Status = "healthy"
	// if err := r.Status().Update(ctx, fitnessProfile); err != nil {
	//     return ctrl.Result{}, err
	// }

	return ctrl.Result{}, nil
}

// SetupWithManager sets up the controller with the Manager.
func (r *FitnessProfileReconciler) SetupWithManager(mgr ctrl.Manager) error {
	return ctrl.NewControllerManagedBy(mgr).
		For(&architectv1alpha1.FitnessProfile{}).
		Complete(r)
}
