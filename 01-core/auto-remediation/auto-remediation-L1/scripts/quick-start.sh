#!/bin/bash

set -e

echo "🤖 Auto-Remediation Engine - Quick Start Script"
echo "================================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found${NC}"
    echo "Creating .env from template..."
    cp .env.example .env
    echo -e "${GREEN}✅ Created .env file${NC}"
    echo ""
    echo -e "${YELLOW}📝 Please edit .env and add your GitHub token and repository${NC}"
    echo "   Required:"
    echo "   - GITHUB_TOKEN=your_token"
    echo "   - GITHUB_REPOSITORY=owner/repo"
    echo ""
    read -p "Press Enter when you've configured .env..."
fi

# Validate required env vars
source .env

if [ -z "$GITHUB_TOKEN" ] || [ "$GITHUB_TOKEN" == "ghp_your_token_here" ]; then
    echo -e "${RED}❌ GITHUB_TOKEN not configured in .env${NC}"
    exit 1
fi

if [ -z "$GITHUB_REPOSITORY" ] || [ "$GITHUB_REPOSITORY" == "your-org/your-repo" ]; then
    echo -e "${RED}❌ GITHUB_REPOSITORY not configured in .env${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Configuration validated${NC}"
echo ""

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version 18+ required (current: $(node -v))${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js version: $(node -v)${NC}"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm ci
echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Build project
echo "🏗️  Building project..."
npm run build
echo -e "${GREEN}✅ Build completed${NC}"
echo ""

# Ask for run mode
echo "Choose run mode:"
echo "  1) Dry run (test mode, no actual changes)"
echo "  2) Production mode (will create actual PRs)"
echo ""
read -p "Enter choice (1 or 2): " choice

case $choice in
    1)
        echo ""
        echo -e "${YELLOW}🧪 Starting in DRY RUN mode${NC}"
        echo "   No actual changes will be made"
        echo ""
        export DRY_RUN=true
        npm start
        ;;
    2)
        echo ""
        echo -e "${YELLOW}⚠️  Starting in PRODUCTION mode${NC}"
        echo "   This will create actual PRs in your repository"
        echo ""
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" == "yes" ]; then
            export DRY_RUN=false
            npm start
        else
            echo "Cancelled."
            exit 0
        fi
        ;;
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac
