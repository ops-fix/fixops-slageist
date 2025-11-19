/**
 * Policy Engine Tests
 *
 * Tests K8s manifest validation against security policies
 */

import { PolicyEngine } from '../../src/engines/policy-engine';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('PolicyEngine', () => {
  let engine: PolicyEngine;

  beforeEach(() => {
    engine = new PolicyEngine();
  });

  describe('Policy Metadata', () => {
    it('should have correct number of policies', () => {
      expect(engine.getPolicyCount()).toBeGreaterThanOrEqual(10);
    });

    it('should list all policies', () => {
      const policies = engine.getPolicies();
      expect(policies).toContain('no-privileged-containers');
      expect(policies).toContain('require-read-only-root');
      expect(policies).toContain('require-limits');
      expect(policies).toContain('drop-capabilities');
    });
  });

  describe('Privileged Containers', () => {
    it('should detect privileged containers in Pod', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: privileged-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    securityContext:
      privileged: true
      `;

      const violations = await engine.validate(manifest);

      const privilegedViolation = violations.find(v => v.policy === 'no-privileged-containers');
      expect(privilegedViolation).toBeDefined();
      expect(privilegedViolation?.severity).toBe('critical');
      expect(privilegedViolation?.message).toContain('privileged mode');
    });

    it('should detect privileged containers in Deployment', async () => {
      const manifest = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: privileged-deployment
spec:
  replicas: 1
  selector:
    matchLabels:
      app: test
  template:
    metadata:
      labels:
        app: test
    spec:
      containers:
      - name: app
        image: nginx:1.21
        securityContext:
          privileged: true
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-privileged-containers')).toBe(true);
    });

    it('should pass for non-privileged containers', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: safe-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    securityContext:
      privileged: false
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-privileged-containers')).toBe(false);
    });
  });

  describe('Resource Limits', () => {
    it('should require resource limits', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-limits-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
      `;

      const violations = await engine.validate(manifest);

      const limitsViolation = violations.find(v => v.policy === 'require-limits');
      expect(limitsViolation).toBeDefined();
      expect(limitsViolation?.severity).toBe('high');
      expect(limitsViolation?.fix).toContain('resources.limits');
    });

    it('should pass when limits are defined', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: with-limits-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        cpu: "500m"
        memory: "256Mi"
      requests:
        cpu: "250m"
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'require-limits')).toBe(false);
    });
  });

  describe('Read-Only Root Filesystem', () => {
    it('should recommend read-only root filesystem', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: writable-root-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const rofsViolation = violations.find(v => v.policy === 'require-read-only-root');
      expect(rofsViolation).toBeDefined();
      expect(rofsViolation?.severity).toBe('medium');
    });

    it('should pass with read-only root filesystem', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: readonly-root-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    securityContext:
      readOnlyRootFilesystem: true
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'require-read-only-root')).toBe(false);
    });
  });

  describe('Capability Dropping', () => {
    it('should require dropping all capabilities', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-drop-caps-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const capViolation = violations.find(v => v.policy === 'drop-capabilities');
      expect(capViolation).toBeDefined();
      expect(capViolation?.severity).toBe('high');
      expect(capViolation?.fix).toContain('drop: ["ALL"]');
    });

    it('should pass when all capabilities are dropped', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: drop-all-caps-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    securityContext:
      capabilities:
        drop: ["ALL"]
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'drop-capabilities')).toBe(false);
    });

    it('should detect dangerous capabilities', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: dangerous-caps-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    securityContext:
      capabilities:
        add: ["SYS_ADMIN", "NET_ADMIN"]
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const dangerousViolation = violations.find(v => v.policy === 'no-dangerous-capabilities');
      expect(dangerousViolation).toBeDefined();
      expect(dangerousViolation?.severity).toBe('critical');
      expect(dangerousViolation?.message).toContain('SYS_ADMIN');
    });
  });

  describe('Privilege Escalation', () => {
    it('should prevent privilege escalation', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: priv-escalation-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const escalationViolation = violations.find(v => v.policy === 'no-privilege-escalation');
      expect(escalationViolation).toBeDefined();
      expect(escalationViolation?.severity).toBe('high');
    });

    it('should pass when privilege escalation is disabled', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-escalation-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    securityContext:
      allowPrivilegeEscalation: false
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-privilege-escalation')).toBe(false);
    });
  });

  describe('Host Access', () => {
    it('should prevent host network access', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: host-network-pod
spec:
  hostNetwork: true
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const hostNetViolation = violations.find(v => v.policy === 'no-host-network');
      expect(hostNetViolation).toBeDefined();
      expect(hostNetViolation?.severity).toBe('critical');
    });

    it('should prevent host PID namespace', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: host-pid-pod
spec:
  hostPID: true
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const hostPidViolation = violations.find(v => v.policy === 'no-host-pid');
      expect(hostPidViolation).toBeDefined();
      expect(hostPidViolation?.severity).toBe('critical');
    });

    it('should prevent host IPC namespace', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: host-ipc-pod
spec:
  hostIPC: true
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const hostIpcViolation = violations.find(v => v.policy === 'no-host-ipc');
      expect(hostIpcViolation).toBeDefined();
      expect(hostIpcViolation?.severity).toBe('high');
    });
  });

  describe('HostPath Volumes', () => {
    it('should prevent hostPath volumes', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: hostpath-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    volumeMounts:
    - name: host-volume
      mountPath: /data
    resources:
      limits:
        memory: "128Mi"
  volumes:
  - name: host-volume
    hostPath:
      path: /var/data
      `;

      const violations = await engine.validate(manifest);

      const hostPathViolation = violations.find(v => v.policy === 'no-host-path-volumes');
      expect(hostPathViolation).toBeDefined();
      expect(hostPathViolation?.severity).toBe('critical');
      expect(hostPathViolation?.message).toContain('host-volume');
    });

    it('should pass with safe volume types', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: safe-volumes-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    volumeMounts:
    - name: config-volume
      mountPath: /config
    resources:
      limits:
        memory: "128Mi"
  volumes:
  - name: config-volume
    configMap:
      name: app-config
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-host-path-volumes')).toBe(false);
    });
  });

  describe('Service Account', () => {
    it('should warn about default service account', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: default-sa-pod
spec:
  serviceAccountName: default
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const saViolation = violations.find(v => v.policy === 'no-default-service-account');
      expect(saViolation).toBeDefined();
      expect(saViolation?.severity).toBe('medium');
    });

    it('should pass with custom service account', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: custom-sa-pod
spec:
  serviceAccountName: app-service-account
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-default-service-account')).toBe(false);
    });
  });

  describe('Run as Non-Root', () => {
    it('should require runAsNonRoot', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: may-run-as-root-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const nonRootViolation = violations.find(v => v.policy === 'run-as-non-root');
      expect(nonRootViolation).toBeDefined();
      expect(nonRootViolation?.severity).toBe('high');
    });

    it('should pass with runAsNonRoot set', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: non-root-pod
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'run-as-non-root')).toBe(false);
    });
  });

  describe('Image Pull Policy', () => {
    it('should recommend image pull policy', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-pull-policy-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const pullPolicyViolation = violations.find(v => v.policy === 'require-image-pull-policy');
      expect(pullPolicyViolation).toBeDefined();
      expect(pullPolicyViolation?.severity).toBe('low');
    });

    it('should pass with imagePullPolicy set', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: with-pull-policy-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    imagePullPolicy: Always
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'require-image-pull-policy')).toBe(false);
    });
  });

  describe('Image Tags', () => {
    it('should detect latest tag', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: latest-tag-pod
spec:
  containers:
  - name: app
    image: nginx:latest
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const latestTagViolation = violations.find(v => v.policy === 'no-latest-tag');
      expect(latestTagViolation).toBeDefined();
      expect(latestTagViolation?.severity).toBe('medium');
    });

    it('should detect missing tag', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-tag-pod
spec:
  containers:
  - name: app
    image: nginx
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-latest-tag')).toBe(true);
    });

    it('should pass with specific version tag', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: versioned-pod
spec:
  containers:
  - name: app
    image: nginx:1.21.6
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-latest-tag')).toBe(false);
    });
  });

  describe('Security Context', () => {
    it('should require security context', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: no-seccontext-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      const secContextViolation = violations.find(v => v.policy === 'require-security-context');
      expect(secContextViolation).toBeDefined();
      expect(secContextViolation?.severity).toBe('high');
    });

    it('should pass with security context defined', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: with-seccontext-pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    securityContext:
      runAsNonRoot: true
      runAsUser: 1000
      allowPrivilegeEscalation: false
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'require-security-context')).toBe(false);
    });
  });

  describe('Init Containers', () => {
    it('should validate init containers', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: init-container-pod
spec:
  initContainers:
  - name: init
    image: busybox:latest
    securityContext:
      privileged: true
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.message.includes('Init container'))).toBe(true);
      expect(violations.some(v => v.policy === 'no-privileged-containers')).toBe(true);
    });
  });

  describe('Multiple Resources', () => {
    it('should validate Deployment', async () => {
      const manifest = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: test-deployment
spec:
  replicas: 3
  selector:
    matchLabels:
      app: test
  template:
    metadata:
      labels:
        app: test
    spec:
      containers:
      - name: app
        image: nginx:latest
      `;

      const violations = await engine.validate(manifest);

      expect(violations.length).toBeGreaterThan(0);
      expect(violations.some(v => v.resource === 'test-deployment')).toBe(true);
    });

    it('should validate StatefulSet', async () => {
      const manifest = `
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: test-statefulset
spec:
  serviceName: test
  replicas: 2
  selector:
    matchLabels:
      app: test
  template:
    metadata:
      labels:
        app: test
    spec:
      hostNetwork: true
      containers:
      - name: app
        image: nginx:1.21
        resources:
          limits:
            memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-host-network')).toBe(true);
    });

    it('should validate multiple documents', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: pod1
spec:
  hostNetwork: true
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
---
apiVersion: v1
kind: Pod
metadata:
  name: pod2
spec:
  hostPID: true
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'no-host-network')).toBe(true);
      expect(violations.some(v => v.policy === 'no-host-pid')).toBe(true);
    });
  });

  describe('Network Policy', () => {
    it('should validate NetworkPolicy', async () => {
      const manifest = `
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: empty-network-policy
spec:
  podSelector: {}
      `;

      const violations = await engine.validate(manifest);

      const netPolViolation = violations.find(v => v.policy === 'network-policy-config');
      expect(netPolViolation).toBeDefined();
      expect(netPolViolation?.severity).toBe('medium');
    });

    it('should pass NetworkPolicy with rules', async () => {
      const manifest = `
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: valid-network-policy
spec:
  podSelector:
    matchLabels:
      app: test
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 8080
      `;

      const violations = await engine.validate(manifest);

      expect(violations.some(v => v.policy === 'network-policy-config')).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid YAML gracefully', async () => {
      const manifest = `
      invalid: yaml: syntax: {{{
      `;

      const violations = await engine.validate(manifest);

      expect(violations).toEqual([]);
    });

    it('should handle empty manifest', async () => {
      const violations = await engine.validate('');

      expect(violations).toEqual([]);
    });

    it('should handle non-K8s YAML', async () => {
      const manifest = `
      some: random
      yaml: file
      without: kubernetes
      `;

      const violations = await engine.validate(manifest);

      expect(violations).toEqual([]);
    });

    it('should handle manifest without metadata', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
spec:
  containers:
  - name: app
    image: nginx:1.21
    resources:
      limits:
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      expect(violations.length).toBeGreaterThan(0);
      expect(violations[0].resource).toBe('unknown');
    });
  });

  describe('Secure Configuration', () => {
    it('should pass fully secure Pod configuration', async () => {
      const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: secure-pod
spec:
  serviceAccountName: app-service-account
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    fsGroup: 2000
  containers:
  - name: app
    image: nginx:1.21.6
    imagePullPolicy: Always
    securityContext:
      runAsNonRoot: true
      runAsUser: 1000
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
    resources:
      limits:
        cpu: "500m"
        memory: "256Mi"
      requests:
        cpu: "250m"
        memory: "128Mi"
      `;

      const violations = await engine.validate(manifest);

      // Should have minimal or no critical/high violations
      const criticalOrHigh = violations.filter(
        v => v.severity === 'critical' || v.severity === 'high'
      );
      expect(criticalOrHigh.length).toBe(0);
    });
  });
});
