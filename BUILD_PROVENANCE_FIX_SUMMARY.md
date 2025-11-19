# Build Provenance Workflow Fix - Issue #750

## Problem Statement

The `build-provenance.yml` workflow was failing because the `actions/attest-build-provenance` action requires either:
- A **public repository** (all GitHub plans), OR
- A **GitHub Enterprise Cloud plan** (for private repositories)

Reference: [actions/attest-build-provenance#750](https://github.com/actions/attest-build-provenance/issues/750)

## Root Cause

The repository `root-gov-dev/ops-core-root-system` is **private**, and the GitHub plan does not include Enterprise Cloud. Therefore, the OIDC attestation signing feature was not available, causing the workflow to fail at the attestation step.

### Failed Jobs:
1. **attest-provenance**: Failed with permissions error (requires public repo or Enterprise Cloud)
2. **verify-provenance**: Failed because provenance files were not generated due to the attestation failure

## Solution Implemented

### 1. Made Attestation Conditional
Updated the `attest-provenance` job to only run for **public repositories**:

```yaml
attest-provenance:
  # Only run for main branch/releases AND skip for private repos without Enterprise Cloud
  if: |
    (github.event_name == 'release' || github.ref == 'refs/heads/main') &&
    github.event.repository.visibility == 'public'
```

### 2. Added Attestation Status Notification
Created a new job `attest-provenance-status` that:
- Runs for all repositories (public and private)
- Displays appropriate status messages
- Explains the limitation for private repositories
- References issue #750 for more context
- Confirms that provenance is still generated

### 3. Updated Summary Report
Enhanced the `provenance-summary` job to:
- Show attestation status (success/skipped/failed)
- Add explanatory note for private repositories
- Maintain all other provenance information

## Changes Made

### File: `.github/workflows/build-provenance.yml`

**Lines Changed:**
- **262-268**: Added comment explaining attestation requirements and issue reference
- **273-276**: Updated conditional to check repository visibility
- **316-351**: Added new `attest-provenance-status` job
- **379**: Added `attest-provenance` to `needs` array in summary job
- **456-464**: Added attestation status logic to summary report
- **474-479**: Added note for private repositories in summary

**Total Changes:** +62 lines, -2 lines modified

## What Still Works

✅ **Build Metadata Collection** - Collects version, commit, and build information  
✅ **Build Artifacts** - Builds project and creates distributable archive  
✅ **SLSA Provenance Generation** - Generates SLSA v0.2 provenance JSON  
✅ **Provenance Verification** - Validates provenance structure and integrity  
✅ **Artifact Upload** - Uploads artifacts with 90-day retention  
✅ **Provenance Upload** - Uploads provenance with 365-day retention  

## What's Skipped (Private Repos Only)

⏭️ **OIDC Attestation Signing** - Requires public repo or Enterprise Cloud plan  
- Provenance is still generated and available as an artifact
- Can be distributed manually if needed
- Can be verified locally using standard SLSA tools

## Benefits

1. **No More Workflow Failures** - Workflow completes successfully for private repos
2. **Clear Status Communication** - Users understand why attestation is skipped
3. **Provenance Still Generated** - SLSA v0.2 provenance is created and stored
4. **Future-Proof** - Will work automatically when repo becomes public or Enterprise Cloud is added
5. **Documented Limitation** - References GitHub issue #750 for transparency

## Testing

### Expected Behavior:

#### For Private Repositories:
- ✅ Metadata collection succeeds
- ✅ Build artifacts succeed
- ✅ Provenance generation succeeds
- ⏭️ Attestation skipped (with informative message)
- ✅ Provenance verification succeeds
- ✅ Summary report generated

#### For Public Repositories:
- ✅ All above steps succeed
- ✅ Attestation created and signed with OIDC
- ✅ Full SLSA Level 2 compliance

## Verification Steps

1. **YAML Syntax**: ✅ Validated with Python YAML parser
2. **Workflow Structure**: ✅ Job dependencies correct
3. **Conditional Logic**: ✅ Repository visibility check added
4. **Error Handling**: ✅ Graceful degradation for private repos

## Migration Path

When the repository becomes public or Enterprise Cloud is added:

1. **No code changes needed** - Workflow automatically adapts
2. **Attestation will start working** - Conditional will evaluate to true
3. **Full SLSA compliance** - OIDC signing will be enabled

## Compliance Status

- ✅ **SLSA Build Level 2** - Provenance generation maintained
- ✅ **in-toto Format** - Standard attestation format preserved
- ✅ **SHA-256 Integrity** - Artifact verification maintained
- ⚠️ **OIDC Signing** - Skipped for private repos (documented limitation)

## References

- [GitHub Actions Issue #750](https://github.com/actions/attest-build-provenance/issues/750)
- [GitHub Docs: Artifact Attestations](https://docs.github.com/en/actions/security-guides/using-artifact-attestations-to-establish-provenance-for-builds)
- [SLSA Framework](https://slsa.dev/)
- [in-toto Attestation](https://in-toto.io/)

## Summary

The fix ensures the build-provenance workflow runs successfully for private repositories while maintaining all provenance generation capabilities. The attestation step is gracefully skipped with clear explanations, and the workflow will automatically enable full attestation when the repository becomes public or Enterprise Cloud is added.
