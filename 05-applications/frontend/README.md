# Frontend Module

## Overview
The Frontend module provides reusable UI components, libraries, and application shells for building AI governance platform interfaces.

## Purpose
- Provide component library for consistent UI/UX
- Implement responsive and accessible interfaces
- Handle client-side state management
- Integrate with platform APIs
- Support multiple frameworks (React, Vue, Angular)

## Prerequisites
- Node.js 20+
- npm or pnpm
- Modern web browser
- Access to platform APIs

## Development

### Local Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start Storybook for component development
npm run storybook
```

### Testing
```bash
# Run unit tests
npm run test:unit

# Run component tests
npm run test:components

# Run visual regression tests
npm run test:visual

# Run accessibility tests
npm run test:a11y
```

## Deployment
```bash
# Build for production
npm run build

# Build component library
npm run build:lib

# Deploy to CDN
npm run deploy
```

## Component Library

### Installation
```bash
npm install @ai-governance/ui
```

### Usage Examples

#### Model Card Component
```tsx
import { ModelCard } from '@ai-governance/ui';

function Dashboard() {
  return (
    <ModelCard
      modelId="fraud-detection-v2"
      name="Fraud Detection Model"
      version="2.1.0"
      status="deployed"
      governanceScore={95}
      onDeploy={handleDeploy}
    />
  );
}
```

#### Policy Editor Component
```tsx
import { PolicyEditor } from '@ai-governance/ui';

function PolicyManagement() {
  return (
    <PolicyEditor
      policy={currentPolicy}
      onChange={handlePolicyChange}
      validationRules={validationSchema}
      onSave={handleSave}
    />
  );
}
```

#### Compliance Dashboard
```tsx
import { ComplianceDashboard } from '@ai-governance/ui';

function Compliance() {
  return (
    <ComplianceDashboard
      metrics={complianceMetrics}
      filters={['iso27001', 'gdpr']}
      onExport={handleExport}
    />
  );
}
```

## Available Components
- **ModelCard**: Display model information and actions
- **PolicyEditor**: Edit governance policies with validation
- **ComplianceDashboard**: Visualize compliance status
- **AuditLogViewer**: Browse and search audit logs
- **DeploymentTimeline**: Show deployment history
- **GovernanceScorecard**: Display governance metrics
- **UserPermissionsPanel**: Manage user access

## Styling

### Theme Configuration
```typescript
import { createTheme } from '@ai-governance/ui';

const theme = createTheme({
  colors: {
    primary: '#0066cc',
    secondary: '#6c757d',
    success: '#28a745',
    warning: '#ffc107',
    danger: '#dc3545',
  },
  spacing: {
    unit: 8,
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
  },
});
```

## Performance
- **Bundle Size**: < 200KB gzipped
- **Code Splitting**: Automatic route-based splitting
- **Lazy Loading**: Components loaded on demand
- **Caching**: Service worker for offline support
- **Performance Budget**: Lighthouse score > 90

## Accessibility
- WCAG 2.1 Level AA compliant
- Keyboard navigation support
- Screen reader optimized
- High contrast mode
- Focus management

## Governance Integration
This module integrates with the AI governance framework:
- Authenticates via `01-core/identity`
- Calls `04-platform/platform-apis`
- Uses types from `10-shared/types`
- Monitored via `08-observability/tracing`
