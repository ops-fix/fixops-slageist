#!/usr/bin/env python3
"""
Auto-Remediation Engine
Automatically fixes common issues based on AI-driven decision support
Version: 1.0.0
"""

import os
import sys
import json
import logging
import argparse
import shlex
import shutil
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
import subprocess
from pathlib import Path

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger('auto-remediation')

# Security: Whitelist of allowed binaries to prevent command injection
SAFE_BIN_WHITELIST = {
    'npm', 'pip', 'python', 'python3', 'git', 'eslint', 'black', 
    'autopep8', 'flake8', 'golangci-lint', 'kubectl', 'helm'
}

# Magic numbers extracted as constants (Comment 7)
CONFIDENCE_HIGH_SEVERITY = 0.90
CONFIDENCE_MEDIUM_SEVERITY = 0.85
CONFIDENCE_CODE_QUALITY = 0.88
CONFIDENCE_NAMING_REQUIRED = 0.90
CONFIDENCE_PATCH_UPDATE = 0.95
CONFIDENCE_MINOR_UPDATE = 0.85
CONFIDENCE_MAJOR_UPDATE = 0.70


def _safe_run(argv: List[str], cwd: Path, timeout: int = 300) -> subprocess.CompletedProcess:
    """
    Safely run a command without shell=True to prevent command injection (Comment 2).
    
    Args:
        argv: Command and arguments as a list
        cwd: Working directory
        timeout: Timeout in seconds
        
    Returns:
        CompletedProcess instance
        
    Raises:
        AssertionError: If binary not in whitelist
        subprocess.TimeoutExpired: If command times out
    """
    if not argv or not argv[0]:
        raise ValueError("Command list cannot be empty")
    
    binary = argv[0]
    # Strip path if present, check just the binary name
    binary_name = os.path.basename(binary)
    
    if binary_name not in SAFE_BIN_WHITELIST:
        raise AssertionError(f"Binary '{binary_name}' not in whitelist. Disallowed for security.")
    
    return subprocess.run(
        argv,
        cwd=cwd,
        capture_output=True,
        text=True,
        timeout=timeout,
        check=False
    )


def detect_project_files(root: Path) -> List[str]:
    """
    Dynamically detect project files instead of hardcoding (Comment 3).
    
    Args:
        root: Repository root directory
        
    Returns:
        List of detected project files
    """
    files = []
    
    # Node.js/JavaScript projects
    if (root / "package.json").exists():
        files += ["package.json", "package-lock.json", "pnpm-lock.yaml", "yarn.lock"]
    
    # Python projects
    if (root / "requirements.txt").exists():
        files += ["requirements.txt", "poetry.lock", "pyproject.toml"]
    
    # Go projects
    if list(root.glob("**/go.mod")):
        files += ["go.mod", "go.sum"]
    
    # Rust projects
    if (root / "Cargo.toml").exists():
        files += ["Cargo.toml", "Cargo.lock"]
    
    # Ruby projects
    if (root / "Gemfile").exists():
        files += ["Gemfile", "Gemfile.lock"]
    
    # Return only files that actually exist
    return sorted(set([f for f in files if (root / f).exists()]))


@dataclass
class RemediationAction:
    """Represents a remediation action to be executed."""
    action_id: str
    action_type: str  # fix_vulnerability, update_dependency, fix_lint, fix_naming, etc.
    description: str
    confidence: float
    automation_level: str  # A, B, C
    files_affected: List[str]
    commands: List[str]
    rollback_commands: List[str]
    estimated_risk: str  # low, medium, high
    requires_manual_review: bool


@dataclass
class RemediationResult:
    """Result of a remediation action."""
    action_id: str
    success: bool
    message: str
    files_modified: List[str]
    pr_url: Optional[str] = None
    issue_url: Optional[str] = None
    execution_time_seconds: float = 0.0


class AutoRemediationEngine:
    """Main auto-remediation engine."""
    
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.confidence_threshold = config.get('confidence_threshold', CONFIDENCE_MEDIUM_SEVERITY)
        self.dry_run = config.get('dry_run', False)
        self.repo_root = Path(config.get('repo_root', '.')).resolve()
        
    def analyze_issue(self, issue_data: Dict[str, Any]) -> Optional[RemediationAction]:
        """Analyze an issue and determine if auto-remediation is possible."""
        issue_type = issue_data.get('type')
        
        if issue_type == 'security_vulnerability':
            return self._analyze_security_vulnerability(issue_data)
        elif issue_type == 'code_quality':
            return self._analyze_code_quality(issue_data)
        elif issue_type == 'naming_violation':
            return self._analyze_naming_violation(issue_data)
        elif issue_type == 'dependency_update':
            return self._analyze_dependency_update(issue_data)
        else:
            logger.warning(f"Unknown issue type: {issue_type}")
            return None
    
    def _analyze_security_vulnerability(self, data: Dict[str, Any]) -> Optional[RemediationAction]:
        """Analyze security vulnerability for auto-remediation."""
        cve_id = data.get('cve_id')
        package = data.get('package')
        current_version = data.get('current_version')
        fixed_version = data.get('fixed_version')
        severity = data.get('severity', 'UNKNOWN')
        
        if not all([package, current_version, fixed_version]):
            logger.error("Incomplete vulnerability data")
            return None
        
        # Determine confidence based on severity and update type (Comment 7: constants)
        confidence = CONFIDENCE_HIGH_SEVERITY if severity in ['CRITICAL', 'HIGH'] else CONFIDENCE_MEDIUM_SEVERITY
        automation_level = 'B' if confidence >= CONFIDENCE_MEDIUM_SEVERITY else 'A'
        
        # Dynamically detect files affected (Comment 3)
        files_affected = detect_project_files(Path(self.repo_root))
        if not files_affected:
            files_affected = ['package.json', 'package-lock.json']  # fallback for Node.js
        
        action = RemediationAction(
            action_id=f"vuln-fix-{cve_id or 'unknown'}",
            action_type='fix_vulnerability',
            description=f"Update {package} from {current_version} to {fixed_version}",
            confidence=confidence,
            automation_level=automation_level,
            files_affected=files_affected,
            commands=[
                f"npm install {package}@{fixed_version}",
                "npm audit fix",
                "npm test"
            ],
            rollback_commands=[
                f"npm install {package}@{current_version}",
                "npm install"
            ],
            estimated_risk='low' if severity != 'CRITICAL' else 'medium',
            requires_manual_review=severity == 'CRITICAL'
        )
        
        return action
    
    def _analyze_code_quality(self, data: Dict[str, Any]) -> Optional[RemediationAction]:
        """Analyze code quality issue for auto-remediation."""
        tool = data.get('tool')
        file_path = data.get('file')
        rule_id = data.get('rule_id')
        auto_fixable = data.get('auto_fixable', False)
        
        if not auto_fixable:
            logger.info(f"Issue in {file_path} is not auto-fixable")
            return None
        
        commands = []
        if tool == 'eslint':
            commands = [f"npx eslint --fix {file_path}"]
        elif tool == 'flake8':
            commands = [f"autopep8 --in-place {file_path}"]
        elif tool == 'golangci-lint':
            commands = [f"golangci-lint run --fix {file_path}"]
        
        action = RemediationAction(
            action_id=f"quality-fix-{rule_id}",
            action_type='fix_code_quality',
            description=f"Auto-fix {rule_id} in {file_path}",
            confidence=CONFIDENCE_CODE_QUALITY,
            automation_level='B',
            files_affected=[file_path],
            commands=commands,
            rollback_commands=[f"git checkout {file_path}"],
            estimated_risk='low',
            requires_manual_review=False
        )
        
        return action
    
    def _analyze_naming_violation(self, data: Dict[str, Any]) -> Optional[RemediationAction]:
        """Analyze naming violation for auto-remediation."""
        resource_type = data.get('resource_type')
        current_name = data.get('current_name')
        suggested_name = data.get('suggested_name')
        
        # Naming changes require high confidence (Comment 7: use constant)
        confidence = data.get('confidence', 0.70)
        
        if confidence < CONFIDENCE_NAMING_REQUIRED:
            logger.info(f"Naming confidence too low: {confidence}, required: {CONFIDENCE_NAMING_REQUIRED}")
            return None
        
        action = RemediationAction(
            action_id=f"naming-fix-{current_name}",
            action_type='fix_naming',
            description=f"Rename {resource_type} from {current_name} to {suggested_name}",
            confidence=confidence,
            automation_level='A',  # Always require manual review for naming
            files_affected=data.get('files_affected', []),
            commands=[f"# Rename {current_name} to {suggested_name}"],
            rollback_commands=[f"# Revert {suggested_name} to {current_name}"],
            estimated_risk='medium',
            requires_manual_review=True
        )
        
        return action
    
    def _analyze_dependency_update(self, data: Dict[str, Any]) -> Optional[RemediationAction]:
        """Analyze dependency update for auto-remediation."""
        package = data.get('package')
        current_version = data.get('current_version')
        new_version = data.get('new_version')
        update_type = data.get('update_type')  # major, minor, patch
        
        # Patches can be auto-applied with high confidence
        # Minor updates require validation
        # Major updates need manual review (Comment 7: use constants)
        confidence_map = {
            'patch': CONFIDENCE_PATCH_UPDATE,
            'minor': CONFIDENCE_MINOR_UPDATE,
            'major': CONFIDENCE_MAJOR_UPDATE
        }
        
        confidence = confidence_map.get(update_type, CONFIDENCE_MAJOR_UPDATE)
        automation_level = 'B' if update_type in ['patch', 'minor'] else 'A'
        
        # Dynamically detect files affected (Comment 3)
        files_affected = detect_project_files(Path(self.repo_root))
        if not files_affected:
            files_affected = ['package.json', 'package-lock.json']  # fallback
        
        action = RemediationAction(
            action_id=f"dep-update-{package}",
            action_type='update_dependency',
            description=f"Update {package} from {current_version} to {new_version} ({update_type})",
            confidence=confidence,
            automation_level=automation_level,
            files_affected=files_affected,
            commands=[
                f"npm install {package}@{new_version}",
                "npm test"
            ],
            rollback_commands=[
                f"npm install {package}@{current_version}"
            ],
            estimated_risk='low' if update_type == 'patch' else 'medium',
            requires_manual_review=update_type == 'major'
        )
        
        return action
    
    def execute_remediation(self, action: RemediationAction) -> RemediationResult:
        """Execute a remediation action."""
        start_time = datetime.now()
        logger.info(f"Executing remediation: {action.description}")
        
        if self.dry_run:
            logger.info(f"[DRY RUN] Would execute commands: {action.commands}")
            return RemediationResult(
                action_id=action.action_id,
                success=True,
                message="Dry run completed successfully",
                files_modified=action.files_affected,
                execution_time_seconds=0.1
            )
        
        files_modified = []
        
        try:
            # Execute commands (Comment 2: use safe_run without shell=True)
            for cmd in action.commands:
                logger.info(f"Running: {cmd}")
                
                # Parse command safely
                try:
                    argv = shlex.split(cmd)
                except ValueError as e:
                    logger.error(f"Failed to parse command '{cmd}': {e}")
                    return RemediationResult(
                        action_id=action.action_id,
                        success=False,
                        message=f"Invalid command syntax: {str(e)}",
                        files_modified=[],
                        execution_time_seconds=(datetime.now() - start_time).total_seconds()
                    )
                
                try:
                    result = _safe_run(argv, Path(self.repo_root), timeout=300)
                except AssertionError as e:
                    logger.error(f"Security error: {e}")
                    return RemediationResult(
                        action_id=action.action_id,
                        success=False,
                        message=f"Security error: {str(e)}",
                        files_modified=[],
                        execution_time_seconds=(datetime.now() - start_time).total_seconds()
                    )
                
                if result.returncode != 0:
                    logger.error(f"Command failed: {cmd}")
                    logger.error(f"Error: {result.stderr}")
                    
                    # Attempt rollback
                    self._rollback(action)
                    
                    return RemediationResult(
                        action_id=action.action_id,
                        success=False,
                        message=f"Command failed: {result.stderr}",
                        files_modified=[],
                        execution_time_seconds=(datetime.now() - start_time).total_seconds()
                    )
            
            files_modified = action.files_affected
            
            # Create PR based on automation level
            pr_url = None
            if action.automation_level == 'A' or action.requires_manual_review:
                pr_url = self._create_pr(action)
            elif action.automation_level == 'B':
                pr_url = self._create_and_merge_pr(action)
            elif action.automation_level == 'C':
                # Directly commit and push
                self._commit_and_push(action)
            
            return RemediationResult(
                action_id=action.action_id,
                success=True,
                message="Remediation completed successfully",
                files_modified=files_modified,
                pr_url=pr_url,
                execution_time_seconds=(datetime.now() - start_time).total_seconds()
            )
            
        except subprocess.TimeoutExpired:
            logger.error("Command timed out")
            self._rollback(action)
            return RemediationResult(
                action_id=action.action_id,
                success=False,
                message="Command timed out",
                files_modified=[],
                execution_time_seconds=(datetime.now() - start_time).total_seconds()
            )
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
            self._rollback(action)
            return RemediationResult(
                action_id=action.action_id,
                success=False,
                message=f"Unexpected error: {str(e)}",
                files_modified=[],
                execution_time_seconds=(datetime.now() - start_time).total_seconds()
            )
    
    def _rollback(self, action: RemediationAction):
        """Rollback a failed remediation (Comment 2: use safe_run)."""
        logger.info("Attempting rollback...")
        for cmd in action.rollback_commands:
            try:
                argv = shlex.split(cmd)
                _safe_run(argv, Path(self.repo_root), timeout=60)
            except Exception as e:
                logger.error(f"Rollback command failed: {e}")
    
    def _create_pr(self, action: RemediationAction) -> Optional[str]:
        """
        Create a pull request for manual review (Comment 5: return None if unavailable).
        
        Returns:
            PR URL if created successfully, None otherwise
        """
        logger.info(f"Creating PR for action: {action.action_id}")
        
        # Check if gh CLI is available
        if not shutil.which("gh"):
            logger.warning("gh CLI not available, cannot create PR")
            return None
        
        try:
            branch = f"auto/remediate-{action.action_id}"
            
            # Create branch (using _safe_run for consistency)
            _safe_run(["git", "checkout", "-b", branch], self.repo_root, timeout=30)
            
            # Stage and commit changes
            _safe_run(["git", "add", "-A"], self.repo_root, timeout=30)
            
            _safe_run(
                ["git", "commit", "-m", f"chore: remediation {action.action_id}"],
                self.repo_root,
                timeout=30
            )
            
            # Push branch
            _safe_run(["git", "push", "-u", "origin", branch], self.repo_root, timeout=60)
            
            # Create PR using gh CLI
            pr_result = _safe_run(
                [
                    "gh", "pr", "create",
                    "--title", f"Remediation {action.action_id}",
                    "--body", f"{action.description}\n\nRisk: {action.estimated_risk}\nConfidence: {action.confidence}",
                    "--base", "main",
                    "--head", branch
                ],
                self.repo_root,
                timeout=60
            )
            
            if pr_result.returncode == 0:
                url = pr_result.stdout.strip()
                logger.info(f"PR created: {url}")
                return url
            else:
                logger.error(f"Failed to create PR: {pr_result.stderr}")
                return None
                
        except Exception as e:
            logger.error(f"Exception creating PR: {e}")
            return None
    
    def _create_and_merge_pr(self, action: RemediationAction) -> Optional[str]:
        """
        Create and auto-merge a pull request (Comment 5: return None if unavailable).
        
        Returns:
            PR URL if created and merged successfully, None otherwise
        """
        logger.info(f"Creating and merging PR for action: {action.action_id}")
        
        # Create PR first
        pr_url = self._create_pr(action)
        if not pr_url:
            return None
        
        # Note: Auto-merge would require additional GitHub API integration
        # For now, just return the PR URL
        logger.warning("Auto-merge not fully implemented, PR created but not merged")
        return pr_url
    
    def _commit_and_push(self, action: RemediationAction):
        """Directly commit and push changes (using safe_run for consistency)."""
        logger.info(f"Committing and pushing changes for action: {action.action_id}")
        try:
            _safe_run(["git", "add", "."], self.repo_root, timeout=30)
            _safe_run(
                ["git", "commit", "-m", f"[Auto-Remediation] {action.description}"],
                self.repo_root,
                timeout=30
            )
            # Note: Push would require authentication
            logger.info("Changes committed (push requires authentication)")
        except Exception as e:
            logger.error(f"Git operation failed: {e}")


def main():
    """Main entry point."""
    parser = argparse.ArgumentParser(description='Auto-Remediation Engine')
    parser.add_argument('--input', required=True, help='Input JSON file with issues')
    parser.add_argument('--confidence-threshold', type=float, default=0.85, help='Confidence threshold')
    parser.add_argument('--dry-run', action='store_true', help='Dry run mode')
    parser.add_argument('--repo-root', default='.', help='Repository root directory')
    parser.add_argument('--output', default='remediation-results.json', help='Output file for results')
    
    args = parser.parse_args()
    
    # Load input
    with open(args.input, 'r') as f:
        issues = json.load(f)
    
    # Configure engine
    config = {
        'confidence_threshold': args.confidence_threshold,
        'dry_run': args.dry_run,
        'repo_root': args.repo_root
    }
    
    engine = AutoRemediationEngine(config)
    
    results = []
    
    # Process each issue
    for issue in issues.get('issues', []):
        logger.info(f"Processing issue: {issue.get('id')}")
        
        action = engine.analyze_issue(issue)
        if not action:
            logger.info(f"No remediation action for issue: {issue.get('id')}")
            continue
        
        # Check confidence threshold
        if action.confidence < args.confidence_threshold:
            logger.info(f"Confidence {action.confidence} below threshold {args.confidence_threshold}")
            continue
        
        # Execute remediation
        result = engine.execute_remediation(action)
        results.append(asdict(result))
        
        logger.info(f"Result: {result.message}")
    
    # Save results
    with open(args.output, 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_issues': len(issues.get('issues', [])),
            'remediation_attempts': len(results),
            'successful_remediations': sum(1 for r in results if r['success']),
            'results': results
        }, f, indent=2)
    
    logger.info(f"Results saved to {args.output}")
    
    # Exit code based on success rate
    success_rate = sum(1 for r in results if r['success']) / len(results) if results else 1.0
    sys.exit(0 if success_rate >= 0.8 else 1)


if __name__ == '__main__':
    main()
