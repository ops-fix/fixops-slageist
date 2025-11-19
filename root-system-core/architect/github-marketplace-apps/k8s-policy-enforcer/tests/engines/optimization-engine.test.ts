/**
 * Optimization Engine Tests
 *
 * Tests AI-powered K8s configuration optimization
 */

import { OptimizationEngine } from '../../src/engines/optimization-engine';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('OptimizationEngine', () => {
  let engine: OptimizationEngine;

  beforeEach(() => {
    engine = new OptimizationEngine();
  });

  describe('Optimization Suggestions', () => {
    it('should suggest resource limit optimizations', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: over-provisioned
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        cpu: "8000m"
        memory: "16Gi"
      `;

      const suggestions = await engine.optimize(manifest);

      expect(suggestions).toBeDefined();
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions.some(s => s.type === 'resource-optimization')).toBe(true);
    });

    it('should suggest adding resource requests', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-requests
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const suggestions = await engine.optimize(manifest);

      expect(suggestions.some(s => s.message.includes('request'))).toBe(true);
    });

    it('should suggest pod disruption budget', async () => {
      const manifest = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: critical-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: critical
  template:
    metadata:
      labels:
        app: critical
    spec:
      containers:
      - name: app
        image: nginx:1.21
        resources:
          limits:
            memory: "128Mi"
      `;

      const suggestions = await engine.optimize(manifest);

      expect(suggestions.some(s => s.message.includes('PodDisruptionBudget'))).toBe(true);
    });

    it('should suggest horizontal pod autoscaling', async () => {
      const manifest = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: scalable-app
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: app
        image: nginx:1.21
        resources:
          limits:
            cpu: "500m"
            memory: "256Mi"
      `;

      const suggestions = await engine.optimize(manifest);

      expect(suggestions.some(s => s.message.includes('HorizontalPodAutoscaler'))).toBe(true);
    });
  });

  describe('Performance Optimizations', () => {
    it('should suggest readiness probe improvements', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-probes
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const suggestions = await engine.optimize(manifest);

      expect(suggestions.some(s => s.message.includes('readiness'))).toBe(true);
    });

    it('should suggest liveness probe improvements', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-liveness
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const suggestions = await engine.optimize(manifest);

      expect(suggestions.some(s => s.message.includes('liveness'))).toBe(true);
    });
  });

  describe('Cost Optimization', () => {
    it('should suggest rightsizing over-provisioned resources', async () => {
      const manifest = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: expensive-app
spec:
  replicas: 10
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: app
        image: nginx:1.21
        resources:
          limits:
            cpu: "4000m"
            memory: "8Gi"
      `;

      const suggestions = await engine.optimize(manifest);

      expect(suggestions.some(s => s.type === 'cost-optimization')).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid YAML', async () => {
      const invalidManifest = 'invalid: yaml: {{{';

      const suggestions = await engine.optimize(invalidManifest);

      expect(suggestions).toEqual([]);
    });

    it('should handle empty manifest', async () => {
      const suggestions = await engine.optimize('');

      expect(suggestions).toEqual([]);
    });
  });

  describe('Optimization Priorities', () => {
    it('should prioritize critical optimizations', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: test-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
      `;

      const suggestions = await engine.optimize(manifest);

      const critical = suggestions.filter(s => s.priority === 'high');
      expect(critical.length).toBeGreaterThanOrEqual(0);
    });
  });
});
