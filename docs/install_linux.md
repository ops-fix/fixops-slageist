# Installing AI Architect Platform on Linux

This guide provides comprehensive installation instructions for the AI Architect Platform on Linux systems.

## Table of Contents

- [Prerequisites](#prerequisites)
- [System Requirements](#system-requirements)
- [Installation Methods](#installation-methods)
  - [Quick Start with Docker Compose](#quick-start-with-docker-compose)
  - [Install from Source](#install-from-source)
  - [Package Manager Installation](#package-manager-installation)
- [Verification](#verification)
- [Next Steps](#next-steps)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before installing the AI Architect Platform, ensure your Linux system has the following dependencies installed:

### Required Dependencies

1. **Node.js 18+**
   ```bash
   # Check Node.js version
   node --version
   ```

2. **pnpm 8+** (Performant npm)
   ```bash
   # Check pnpm version
   pnpm --version
   ```

3. **Git 2.30+**
   ```bash
   # Check Git version
   git --version
   ```

### Optional Dependencies (Recommended)

4. **Docker 20+** (for containerized deployment)
   ```bash
   # Check Docker version
   docker --version
   ```

5. **Docker Compose** (for multi-service orchestration)
   ```bash
   # Check Docker Compose version
   docker-compose --version
   ```

6. **Kubernetes 1.25+** (for production deployment)
   ```bash
   # Check kubectl version
   kubectl version --client
   ```

## System Requirements

### Minimum Requirements

- **CPU**: 2 cores
- **RAM**: 4 GB
- **Disk Space**: 10 GB free space
- **OS**: Ubuntu 20.04+, Debian 11+, RHEL 8+, Fedora 35+, or compatible distributions

### Recommended for Production

- **CPU**: 4+ cores
- **RAM**: 8+ GB
- **Disk Space**: 20+ GB free space
- **OS**: Ubuntu 22.04 LTS, Debian 12, RHEL 9, or compatible distributions

## Installation Methods

### Quick Start with Docker Compose

This is the **recommended method** for most users as it handles all dependencies and service orchestration automatically.

#### 1. Install Prerequisites

**Ubuntu/Debian:**
```bash
# Update package list
sudo apt update

# Install Docker
sudo apt install -y docker.io docker-compose

# Add your user to the docker group
sudo usermod -aG docker $USER

# Apply group changes (log out and back in, or run)
newgrp docker

# Install Git
sudo apt install -y git
```

**RHEL/CentOS/Fedora:**
```bash
# Install Docker
sudo dnf install -y docker docker-compose

# Start and enable Docker
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to the docker group
sudo usermod -aG docker $USER

# Apply group changes
newgrp docker

# Install Git
sudo dnf install -y git
```

#### 2. Clone the Repository

```bash
# Clone the repository
git clone https://github.com/root-gov-dev/ops-core-root-system.git
cd ops-core-root-system
```

#### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit configuration (optional)
nano .env
```

**Important environment variables:**
- `JWT_SECRET`: Secret key for authentication (change in production)
- `GITHUB_TOKEN`: GitHub token for CI/CD integration (optional)
- `OPENAI_API_KEY`: OpenAI API key for AI features (optional)

#### 4. Start the Platform

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

#### 5. Access Services

Once started, access the following services:

- **Frontend UI**: http://localhost:5173
- **Backend API**: http://localhost:3004
- **Identity Service**: http://localhost:3001
- **FixOps SLAgeist**: http://localhost:3010/consciousness
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001

#### 6. Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v
```

### Install from Source

This method gives you more control and is suitable for development.

#### 1. Install Node.js and pnpm

**Ubuntu/Debian:**
```bash
# Install Node.js via NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
curl -fsSL https://get.pnpm.io/install.sh | sh -
source ~/.bashrc
```

**RHEL/CentOS/Fedora:**
```bash
# Install Node.js via NodeSource
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo dnf install -y nodejs

# Install pnpm
curl -fsSL https://get.pnpm.io/install.sh | sh -
source ~/.bashrc
```

**Arch Linux:**
```bash
# Install Node.js
sudo pacman -S nodejs npm

# Install pnpm
npm install -g pnpm
```

#### 2. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/root-gov-dev/ops-core-root-system.git
cd ops-core-root-system

# Install dependencies
pnpm install

# Verify workspaces
pnpm list -r --depth 0
```

#### 3. Configure Services

```bash
# Copy environment template
cp .env.example .env

# Edit as needed
nano .env
```

#### 4. Start Development Mode

```bash
# Start all services in development mode
pnpm dev

# Or start specific services:
pnpm dev:frontend  # Frontend only (port 5173)
pnpm dev:backend   # Backend only (port 3004)
```

#### 5. Build for Production

```bash
# Build all packages
pnpm build

# Type check
pnpm type-check

# Run tests
pnpm test

# Lint code
pnpm lint
```

### Package Manager Installation

For advanced users who want to install via system package managers.

#### Using a Custom Repository

We provide installation scripts for common package managers:

**Debian/Ubuntu (APT):**
```bash
# Download and run installation script
curl -fsSL https://raw.githubusercontent.com/root-gov-dev/ops-core-root-system/main/scripts/install.sh | sudo bash
```

**RHEL/Fedora (DNF/YUM):**
```bash
# Download and run installation script
curl -fsSL https://raw.githubusercontent.com/root-gov-dev/ops-core-root-system/main/scripts/install-rpm.sh | sudo bash
```

**Note**: These scripts are currently placeholders. For now, use Docker Compose or source installation methods.

## Verification

After installation, verify the platform is working correctly:

### 1. Check Service Health

```bash
# Using Docker Compose
docker-compose ps

# Check individual services
curl http://localhost:3001/health  # Identity Service
curl http://localhost:3004/health  # Backend
curl http://localhost:3010/consciousness  # FixOps SLAgeist
```

### 2. View System Consciousness

The platform includes a unique consciousness monitoring system:

```bash
# Watch consciousness stream
./watch-consciousness.sh

# View consciousness state (JSON)
curl http://localhost:3010/consciousness | jq

# Open visualization in browser
# File: 01-core/lifecycle/fixops-slageist/consciousness.html
```

### 3. Run Tests

```bash
# From source installation
pnpm test

# Run specific test suites
pnpm test:unit
```

### 4. Check Logs

```bash
# Docker Compose logs
docker-compose logs -f

# Specific service logs
docker-compose logs -f backend
docker-compose logs -f identity-service
docker-compose logs -f fixops-slageist
```

## Next Steps

After successful installation:

1. **Read the Quick Start Guide**: [QUICKSTART.md](../QUICKSTART.md)
2. **Explore the Architecture**: [TIER_STRUCTURE_GUIDE.md](../TIER_STRUCTURE_GUIDE.md)
3. **Configure AI Features**: [CONFIGURATION_REFERENCE.md](../CONFIGURATION_REFERENCE.md)
4. **Deploy to Production**: [OPERATIONS_MANUAL.md](../OPERATIONS_MANUAL.md)
5. **Set up CI/CD**: See `.github/workflows/` for GitHub Actions examples

### Common Next Actions

```bash
# View all available commands
pnpm run

# Generate compliance report
pnpm run generate-compliance-report

# Validate governance
pnpm run validate-governance

# Check architecture
pnpm run validate-architecture
```

## Troubleshooting

### Common Issues

#### Issue: Port Already in Use

If you see errors about ports being in use:

```bash
# Check what's using the port
sudo lsof -i :3004
sudo lsof -i :5173

# Kill the process or change ports in .env file
```

#### Issue: Docker Permission Denied

```bash
# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Or run with sudo (not recommended for production)
sudo docker-compose up -d
```

#### Issue: Node Version Mismatch

```bash
# Check Node.js version
node --version

# Install required version (18+)
# Use nvm for version management
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
```

#### Issue: pnpm Command Not Found

```bash
# Reinstall pnpm
curl -fsSL https://get.pnpm.io/install.sh | sh -
source ~/.bashrc

# Or via npm
npm install -g pnpm
```

#### Issue: Database Connection Errors

```bash
# Check if PostgreSQL is running (in Docker)
docker-compose ps database

# Reset database volumes
docker-compose down -v
docker-compose up -d
```

#### Issue: Out of Memory

For systems with limited RAM:

```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"

# Or modify package.json scripts with the flag
```

### Getting Help

If you encounter issues not covered here:

1. **Check Documentation**: Browse [docs/](../docs/) for guides
2. **Search Issues**: https://github.com/root-gov-dev/ops-core-root-system/issues
3. **GitHub Discussions**: https://github.com/root-gov-dev/ops-core-root-system/discussions
4. **Operations Manual**: [OPERATIONS_MANUAL.md](../OPERATIONS_MANUAL.md)

### Useful Debug Commands

```bash
# Check system resources
df -h                    # Disk space
free -h                  # Memory
docker stats             # Container resource usage

# Network debugging
docker network ls
docker network inspect ops-core-root-system_core-network

# Container debugging
docker-compose exec backend sh
docker-compose logs --tail=100 backend
```

## Advanced Topics

### Kubernetes Deployment

For production Kubernetes deployment:

```bash
# See tier-specific manifests
ls -la */*/L2-kubernetes/manifests/
ls -la */*/L3-enterprise/manifests/
ls -la */*/L4-multicloud/manifests/

# Deploy using kubectl
kubectl apply -f 01-core/identity/L2-kubernetes/manifests/
```

### Custom Builds

```bash
# Build specific components
pnpm build:frontend
pnpm build:backend

# Clean and rebuild
pnpm clean
pnpm install
pnpm build
```

### Development with Hot Reload

```bash
# Frontend with Vite hot reload
cd root-system-core/apps/frontend
pnpm dev

# Backend with watch mode
cd root-system-core/apps/backend
pnpm dev
```

---

**Version**: 2.0.0  
**Last Updated**: November 2025  
**License**: Apache 2.0

For more information, visit the [main README](../README.md) or the [documentation index](../docs/README.md).
