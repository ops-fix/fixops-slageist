# Web

Frontend applications and shared libraries for the Regulatory Agency Proxy platform.

## Structure

- `apps/` - Web applications
  - `console/` - **Administrative console** - Full React application with AI Architect, governance dashboard, and system management features
  - `portal/` - User portal (placeholder)
- `libs/` - Shared frontend libraries
  - `core-auth/` - Authentication library (placeholder)
  - `core-api/` - **API client library** - Contains all API services, interceptors, and client modules
  - `feature-flags/` - Feature flag management (placeholder)
  - `ui/` - **UI component library** - Complete shadcn/ui components and utilities
  - `telemetry/` - Frontend telemetry (placeholder)

## Console Application

The console app is a comprehensive administrative interface that includes:

- AI Architect integration with intelligent code generation
- Governance dashboard and compliance monitoring  
- System status monitoring
- Feature checklist and tracking
- Domain-driven design architecture
- Store management with Redux patterns
- Routing and navigation
- API integration layer

### Running the Console

```bash
# From project root
npm run dev:console

# Or directly in the console directory
cd regulatory-agency-proxy/web/apps/console
npm run dev
```

### Building the Console

```bash
# From project root  
npm run build:console

# Or directly in the console directory
cd regulatory-agency-proxy/web/apps/console
npm run build
```

## Shared Libraries

### UI Library (`libs/ui`)

Complete set of React UI components based on shadcn/ui:
- All Radix UI primitives
- Custom styled components
- Utility functions for class names and styling
- Tailwind CSS integration

### Core API Library (`libs/core-api`)

API client implementation:
- HTTP client setup
- Request/response interceptors
- Module-based API endpoints (auth, user, canonical)
- Type definitions

## Development

This monorepo uses npm workspaces to manage dependencies across apps and libraries.

```bash
# Install all dependencies
npm install

# Run type checking
npm run type-check

# Format code
npm run format
```
