#!/usr/bin/env bash
set -euo pipefail

WORKFLOW_PATH=".github/workflows/auto-workflow-health-monitor-fix.yml"
BRANCH="fix/auto-workflow-health-monitor"
COMMIT_MSG="chore(workflow): add Auto Workflow Health Monitor fix workflow"
PR_TITLE="Auto Workflow Health Monitor: add robust fix-info producer/consumer and PR creation"
PR_BODY="Adds a workflow that explicitly produces fix-branch info, uploads/downloads and validates artifact, and ensures remote branch exists before creating PR. Replace the placeholder produce step with real detection logic."

# ensure running in repo root
if [ ! -d .git ]; then
  echo "Run this script from the repository root (where .git exists)."
  exit 1
fi

# ensure gh exists
if ! command -v gh >/dev/null 2>&1; then
  echo "gh CLI not found. Install GitHub CLI first: https://cli.github.com/"
  exit 1
fi

mkdir -p .github/workflows

# write workflow file (skip if already present)
if [ ! -f "${WORKFLOW_PATH}" ]; then
  cat > "${WORKFLOW_PATH}" <<'YML'
# Paste the exact YAML content from the workflow file here if needed.
# If you already created the workflow file manually, this heredoc can be skipped.
YML
fi

git fetch origin
git checkout -b "${BRANCH}"

git add "${WORKFLOW_PATH}"
git commit -m "${COMMIT_MSG}" || echo "No changes to commit"
git push --set-upstream origin "${BRANCH}"

# If you exported GH_PAT, authenticate non-interactively; otherwise login interactively
if [ -n "${GH_PAT:-}" ]; then
  echo "Authenticating gh with GH_PAT from environment..."
  echo "${GH_PAT}" | gh auth login --with-token
fi

gh pr create --title "${PR_TITLE}" --body "${PR_BODY}" --base main --head "${BRANCH}" || {
  echo "gh pr create failed; ensure gh is authenticated. You can run 'gh auth login' and retry."
  exit 1
}

echo "PR created (or attempted)."
