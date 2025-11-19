# Fuzz Testing Module

## Overview
Fuzz testing infrastructure using OSS-Fuzz, go-fuzz, and AFL for discovering security vulnerabilities and edge cases.

## Purpose
- Discover security vulnerabilities
- Find edge cases and crashes
- Test input validation
- Improve code robustness
- Enable continuous fuzzing

## Prerequisites
- Fuzzing tools (OSS-Fuzz, go-fuzz, AFL)
- Code instrumentation
- Corpus collection

## Development
```bash
# Go fuzzing
go test -fuzz=FuzzPolicyParser

# Build for OSS-Fuzz
./build-fuzzers.sh
```

## Fuzz Target Example (Go)
```go
func FuzzPolicyParser(f *testing.F) {
    // Seed corpus
    f.Add([]byte(`{"name": "test", "rules": []}`))
    
    f.Fuzz(func(t *testing.T, data []byte) {
        policy, err := ParsePolicy(data)
        if err != nil {
            return  // Invalid input is expected
        }
        
        // Validate parsed policy doesn't cause crashes
        _ = policy.Validate()
        _ = policy.Apply(mockResource)
    })
}
```

## OSS-Fuzz Integration
```dockerfile
# Dockerfile for OSS-Fuzz
FROM gcr.io/oss-fuzz-base/base-builder
RUN git clone https://github.com/ai-governance/platform
WORKDIR platform
COPY build.sh $SRC/
```

## Continuous Fuzzing
```yaml
# .github/workflows/fuzz.yml
name: Continuous Fuzzing
on:
  schedule:
    - cron: '0 */6 * * *'
jobs:
  fuzz:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Fuzz Tests
        run: go test -fuzz=. -fuzztime=1h
```

## Governance Integration
Tests APIs from `04-platform/platform-apis` and policies from `07-security/policy-enforcement`.
