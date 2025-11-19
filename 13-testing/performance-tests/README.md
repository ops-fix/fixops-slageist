# testing/performance-tests

Performance, load, and stress testing assets for the ops-core root system. This module hosts
load generation scripts, reusable K6 scenarios, and automation helpers for producing repeatable
performance baselines across tiers.

- **ModuleIdBase**: `testing.performance-tests`
- **Tier Structure**: L1-L5

## Directory Layout

```
13-testing/performance-tests/
├── performance-tests-L3/      # Core load and stress testing assets
├── module.yaml                # Tier metadata
├── README.md                  # This file
```

Lower tiers (L1/L2) focus on baselining and smoke validations, while upper tiers (L4/L5) extend
these foundations with governance, observability, and chaos-driven performance verification. The
current drop delivers the shared scenarios that L3 and above consume.
