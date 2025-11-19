# Policy Enforcement Module

## Overview
The Policy Enforcement module provides runtime policy enforcement for security, compliance, and governance policies using Open Policy Agent (OPA), Kyverno, and custom policy engines.

## Purpose
- Enforce security policies at runtime
- Validate Kubernetes resources before admission
- Implement governance rules as code
- Prevent policy violations
- Audit policy compliance
- Enable continuous compliance monitoring

## Prerequisites
- Kubernetes cluster (v1.24+)
- OPA or Gatekeeper installed
- Kyverno (optional)
- TLS certificates for webhooks

## Development

### Local Development
```bash
# Install dependencies
pip install -r requirements.txt

# Run policy engine locally
python -m policy_engine

# Test policies with OPA
opa test policies/ -v
```

### Testing
```bash
# Run unit tests
pytest tests/unit

# Test policy evaluation
pytest tests/policies

# Test webhook
pytest tests/webhook
```

## Deployment
```bash
# Deploy Gatekeeper
kubectl apply -f https://raw.githubusercontent.com/open-policy-agent/gatekeeper/release-3.14/deploy/gatekeeper.yaml

# Deploy custom policies
kubectl apply -f policies/

# Deploy admission webhook
kubectl apply -f deploy/webhook/
```

## Policy Examples

### OPA/Rego Policy
```rego
# policies/require-labels.rego
package kubernetes.admission

deny[msg] {
    input.request.kind.kind == "Pod"
    not input.request.object.metadata.labels["governance-approved"]
    msg := "All pods must have 'governance-approved' label"
}

deny[msg] {
    input.request.kind.kind == "Deployment"
    not input.request.object.spec.template.metadata.labels.owner
    msg := "All deployments must specify an owner label"
}
```

### Gatekeeper ConstraintTemplate
```yaml
apiVersion: templates.gatekeeper.sh/v1
kind: ConstraintTemplate
metadata:
  name: k8srequiregovernancelabels
spec:
  crd:
    spec:
      names:
        kind: K8sRequireGovernanceLabels
      validation:
        openAPIV3Schema:
          type: object
          properties:
            labels:
              type: array
              items:
                type: string
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package k8srequiregovernancelabels
        
        violation[{"msg": msg}] {
          provided := {label | input.review.object.metadata.labels[label]}
          required := {label | label := input.parameters.labels[_]}
          missing := required - provided
          count(missing) > 0
          msg := sprintf("Missing required labels: %v", [missing])
        }
```

### Gatekeeper Constraint
```yaml
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sRequireGovernanceLabels
metadata:
  name: require-governance-labels
spec:
  match:
    kinds:
      - apiGroups: ["apps"]
        kinds: ["Deployment"]
  parameters:
    labels:
      - "governance-approved"
      - "owner"
      - "environment"
```

### Kyverno Policy
```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-signed-images
spec:
  validationFailureAction: enforce
  background: true
  rules:
    - name: verify-image-signature
      match:
        any:
        - resources:
            kinds:
              - Pod
      verifyImages:
        - imageReferences:
            - "ghcr.io/ai-governance/*"
          attestors:
            - count: 1
              entries:
                - keys:
                    publicKeys: |-
                      -----BEGIN PUBLIC KEY-----
                      ...
                      -----END PUBLIC KEY-----
```

## Policy Categories

### 1. Security Policies
```yaml
# Require non-root containers
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-non-root
spec:
  rules:
    - name: validate-runAsNonRoot
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: "Containers must run as non-root"
        pattern:
          spec:
            containers:
              - securityContext:
                  runAsNonRoot: true
```

### 2. Governance Policies
```yaml
# Require governance approval
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-governance-approval
spec:
  rules:
    - name: check-approval
      match:
        resources:
          kinds:
            - Deployment
          namespaces:
            - production
      validate:
        message: "Production deployments require governance approval"
        pattern:
          metadata:
            annotations:
              governance.ai/approved: "true"
```

### 3. Compliance Policies
```yaml
# GDPR data classification
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: gdpr-data-classification
spec:
  rules:
    - name: require-data-classification
      match:
        resources:
          kinds:
            - ConfigMap
            - Secret
      validate:
        message: "Data resources must have classification label"
        pattern:
          metadata:
            labels:
              data-classification: "?*"
```

## Admission Webhook

### Webhook Configuration
```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: governance-policy-webhook
webhooks:
  - name: validate.governance.ai
    clientConfig:
      service:
        name: policy-enforcement
        namespace: governance-system
        path: "/validate"
      caBundle: <base64-encoded-ca-cert>
    rules:
      - operations: ["CREATE", "UPDATE"]
        apiGroups: ["*"]
        apiVersions: ["*"]
        resources: ["*"]
    admissionReviewVersions: ["v1"]
    sideEffects: None
```

### Webhook Handler
```python
# webhook.py
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/validate', methods=['POST'])
def validate():
    admission_review = request.json
    
    # Extract request
    req = admission_review['request']
    
    # Evaluate policies
    result = evaluate_policies(req)
    
    # Return admission response
    return jsonify({
        'apiVersion': 'admission.k8s.io/v1',
        'kind': 'AdmissionReview',
        'response': {
            'uid': req['uid'],
            'allowed': result.allowed,
            'status': {
                'message': result.message
            }
        }
    })
```

## Policy Evaluation

### CLI Tool
```bash
# Evaluate policy against resource
policy-enforce eval \
  --policy policies/require-labels.rego \
  --resource deployment.yaml

# Dry-run enforcement
policy-enforce dry-run \
  --policies policies/ \
  --resources manifests/

# Test all policies
policy-enforce test policies/
```

### API
```bash
# Evaluate via API
curl -X POST http://localhost:8181/v1/data/kubernetes/admission \
  -H "Content-Type: application/json" \
  -d @request.json
```

## Monitoring and Reporting

### Policy Violations
```bash
# List violations
kubectl get constraints -A

# Get violation details
kubectl describe constraint require-governance-labels

# Export violations
policy-enforce report violations --output json
```

### Metrics
```bash
# Policy evaluation metrics
policy_evaluations_total{policy="require-labels"} 1523
policy_violations_total{policy="require-labels"} 12
policy_evaluation_duration_seconds{policy="require-labels"} 0.023
```

## Governance Integration
This module integrates with the AI governance framework:
- Uses policies from `03-ai-governance/policy-evaluator`
- Verifies attestations from `07-security/attestation`
- Emits events to `01-core/eventing`
- Monitored via `08-observability/logging`
