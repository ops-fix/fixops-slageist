#!/usr/bin/env python3
"""
Tier Validation Script
Validates module structure and tier compliance for all modules
"""

import os
import sys
import yaml
from pathlib import Path
from typing import Dict, List, Tuple

# ANSI color codes
class Colors:
    RED = '\033[0;31m'
    GREEN = '\033[0;32m'
    YELLOW = '\033[1;33m'
    BLUE = '\033[0;34m'
    NC = '\033[0m'  # No Color

# Configuration
ROOT_DIR = Path(__file__).parent.parent
TIER_LEVELS = ['L1', 'L2', 'L3', 'L4', 'L5']

# Domain mappings
MODULE_DOMAINS = {
    '01-core': 'core',
    '02-intelligence': 'intelligence',
    '03-ai-governance': 'ai-governance',
    '04-platform': 'platform',
    '05-applications': 'applications',
    '06-devops': 'devops',
    '07-security': 'security',
    '08-observability': 'observability',
    '09-integration': 'integration',
    '10-shared': 'shared',
    '11-examples': 'examples',
    '12-documentation': 'documentation',
    '13-testing': 'testing',
}

# Counters
stats = {
    'total': 0,
    'passed': 0,
    'failed': 0,
    'warnings': 0
}

def validate_module_structure(module_path: Path, module_name: str) -> Tuple[bool, List[str]]:
    """Validate the structure of a module"""
    errors = []
    warnings = []
    
    print(f"{Colors.BLUE}Validating: {module_path.relative_to(ROOT_DIR)}{Colors.NC}")
    
    # Check for module.yaml
    module_yaml = module_path / 'module.yaml'
    if not module_yaml.exists():
        errors.append(f"Missing module.yaml")
        print(f"{Colors.RED}  ✗ Missing module.yaml{Colors.NC}")
    else:
        print(f"{Colors.GREEN}  ✓ module.yaml exists{Colors.NC}")
        
        try:
            # Validate YAML syntax
            with open(module_yaml, 'r') as f:
                data = yaml.safe_load(f)
            
            print(f"{Colors.GREEN}  ✓ Valid YAML syntax{Colors.NC}")
            
            # Check required fields
            if 'apiVersion' not in data:
                errors.append("Missing apiVersion")
                print(f"{Colors.RED}  ✗ Missing apiVersion{Colors.NC}")
            else:
                print(f"{Colors.GREEN}  ✓ Has apiVersion{Colors.NC}")
            
            if data.get('kind') != 'Module':
                errors.append("Missing or incorrect kind (should be 'Module')")
                print(f"{Colors.RED}  ✗ Missing kind: Module{Colors.NC}")
            else:
                print(f"{Colors.GREEN}  ✓ Has kind: Module{Colors.NC}")
            
            if 'spec' not in data or 'moduleIdBase' not in data['spec']:
                errors.append("Missing moduleIdBase in spec")
                print(f"{Colors.RED}  ✗ Missing moduleIdBase{Colors.NC}")
            else:
                print(f"{Colors.GREEN}  ✓ Has moduleIdBase{Colors.NC}")
            
            # Check tier configuration
            if 'spec' in data and 'tiers' in data['spec']:
                configured_tiers = {tier['name'] for tier in data['spec']['tiers']}
                for tier_level in TIER_LEVELS:
                    if tier_level in configured_tiers:
                        print(f"{Colors.GREEN}  ✓ Tier {tier_level} configured{Colors.NC}")
                    else:
                        warnings.append(f"Tier {tier_level} not configured")
                        print(f"{Colors.YELLOW}  ⚠ Tier {tier_level} not found{Colors.NC}")
                        stats['warnings'] += 1
            else:
                errors.append("Missing tiers configuration")
                print(f"{Colors.RED}  ✗ Missing tiers configuration{Colors.NC}")
                
        except yaml.YAMLError as e:
            errors.append(f"Invalid YAML: {e}")
            print(f"{Colors.RED}  ✗ Invalid YAML syntax: {e}{Colors.NC}")
        except Exception as e:
            errors.append(f"Error reading module.yaml: {e}")
            print(f"{Colors.RED}  ✗ Error: {e}{Colors.NC}")
    
    # Check for README.md
    readme = module_path / 'README.md'
    if not readme.exists():
        errors.append("Missing README.md")
        print(f"{Colors.RED}  ✗ Missing README.md{Colors.NC}")
    else:
        print(f"{Colors.GREEN}  ✓ README.md exists{Colors.NC}")
    
    # Check for tier directories
    for tier in TIER_LEVELS:
        tier_dir = module_path / f"{module_name}-{tier}"
        if tier_dir.exists():
            print(f"{Colors.GREEN}  ✓ Tier directory {module_name}-{tier} exists{Colors.NC}")
        else:
            errors.append(f"Missing tier directory {module_name}-{tier}")
            print(f"{Colors.RED}  ✗ Missing tier directory {module_name}-{tier}{Colors.NC}")
    
    return len(errors) == 0, errors

def validate_naming_convention(module_path: Path, domain: str, module_name: str) -> Tuple[bool, List[str]]:
    """Validate naming conventions"""
    errors = []
    
    module_yaml = module_path / 'module.yaml'
    if module_yaml.exists():
        try:
            with open(module_yaml, 'r') as f:
                data = yaml.safe_load(f)
            
            module_id_base = data.get('spec', {}).get('moduleIdBase', '')
            expected_id = f"{domain}.{module_name}"
            
            if module_id_base == expected_id:
                print(f"{Colors.GREEN}  ✓ Naming convention correct: {module_id_base}{Colors.NC}")
            else:
                errors.append(f"Naming mismatch. Expected: {expected_id}, Got: {module_id_base}")
                print(f"{Colors.RED}  ✗ Naming convention mismatch. Expected: {expected_id}, Got: {module_id_base}{Colors.NC}")
        except Exception as e:
            errors.append(f"Error validating naming: {e}")
    
    return len(errors) == 0, errors

def main():
    print(f"{Colors.BLUE}{'='*40}")
    print("Tier Validation Script")
    print(f"{'='*40}{Colors.NC}")
    print(f"Root Directory: {ROOT_DIR}")
    print()
    
    os.chdir(ROOT_DIR)
    
    # Iterate through all category directories
    for category, domain in MODULE_DOMAINS.items():
        category_path = ROOT_DIR / category
        
        if not category_path.exists():
            continue
        
        print(f"\n{Colors.BLUE}{'='*40}")
        print(f"Category: {category} (domain: {domain})")
        print(f"{'='*40}{Colors.NC}\n")
        
        # Iterate through modules in this category
        for module_path in sorted(category_path.iterdir()):
            if not module_path.is_dir() or module_path.name == 'README.md':
                continue
            
            # Skip directories that don't have module.yaml (not standalone modules)
            module_yaml = module_path / 'module.yaml'
            if not module_yaml.exists():
                continue
            
            module_name = module_path.name
            stats['total'] += 1
            
            # Validate module structure
            structure_valid, structure_errors = validate_module_structure(module_path, module_name)
            
            # Validate naming convention
            naming_valid, naming_errors = validate_naming_convention(module_path, domain, module_name)
            
            if structure_valid and naming_valid:
                print(f"{Colors.GREEN}  ✓ Module validation passed{Colors.NC}\n")
                stats['passed'] += 1
            else:
                print(f"{Colors.RED}  ✗ Module validation failed{Colors.NC}")
                if structure_errors:
                    for error in structure_errors:
                        print(f"{Colors.RED}    - {error}{Colors.NC}")
                if naming_errors:
                    for error in naming_errors:
                        print(f"{Colors.RED}    - {error}{Colors.NC}")
                print()
                stats['failed'] += 1
    
    # Print summary
    print(f"\n{Colors.BLUE}{'='*40}")
    print("Validation Summary")
    print(f"{'='*40}{Colors.NC}")
    print(f"Total Modules:  {stats['total']}")
    print(f"{Colors.GREEN}Passed:         {stats['passed']}{Colors.NC}")
    print(f"{Colors.RED}Failed:         {stats['failed']}{Colors.NC}")
    print(f"{Colors.YELLOW}Warnings:       {stats['warnings']}{Colors.NC}")
    
    # Calculate success rate
    if stats['total'] > 0:
        success_rate = (stats['passed'] * 100) // stats['total']
        print(f"\nSuccess Rate:   {success_rate}%")
    
    print()
    
    # Exit with appropriate code
    if stats['failed'] > 0:
        print(f"{Colors.RED}Validation FAILED{Colors.NC}")
        return 1
    else:
        print(f"{Colors.GREEN}Validation PASSED{Colors.NC}")
        return 0

if __name__ == '__main__':
    sys.exit(main())
