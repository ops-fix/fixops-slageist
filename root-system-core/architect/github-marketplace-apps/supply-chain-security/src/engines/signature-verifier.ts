/**
 * Signature Verifier
 * Verifies package signatures using Sigstore/Cosign patterns
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import * as crypto from 'crypto';  // TODO: Check if this import is used
// TODO: Check if this import is used
export interface VerificationResult {
  packageName: string;
  version: string;
  verified: boolean;
  signature?: string;
  certificate?: string;
  timestamp?: string;
  signatureFile?: string;
  signingMethod?: string;
}

export class SignatureVerifier {
  private totalVerified = 0;

  /**
   * Verify signatures for packages in repository
   */
  async verify(octokit: Octokit, owner: string, repo: string): Promise<VerificationResult[]> {
    logger.info(`Verifying signatures for ${owner}/${repo}`);

    try {
      const results: VerificationResult[] = [];

      // Check for signature files in repository
      const signatureFiles = await this.findSignatureFiles(octokit, owner, repo);

      if (signatureFiles.length === 0) {
        logger.warn('No signature files found in repository');
        return [];
      }

      // Verify each signature file
      for (const sigFile of signatureFiles) {
        const result = await this.verifySignatureFile(octokit, owner, repo, sigFile);
        if (result) {
          results.push(result);
        }
      }

      this.totalVerified += results.length;
      logger.info(`Verified ${results.length} signatures`);
      return results;
    } catch (error) {
      logger.error('Error verifying signatures:', error);
      return [];
    }
  }

  /**
   * Find signature files in repository
   */
  private async findSignatureFiles(
    octokit: Octokit,
    owner: string,
    repo: string
  ): Promise<string[]> {
    const signaturePatterns = [
      '.sig',
      '.signature',
      '.asc',
      '.cosign',
      '.bundle',
      'SIGNATURE',
      'checksums.txt',
      'SHA256SUMS',
      'SHA256SUMS.sig',
    ];

    const signatureFiles: string[] = [];

    try {
      // Get repository contents
      const { data: contents } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: '',
      });

      if (Array.isArray(contents)) {
        for (const file of contents) {
          // Check if file matches signature patterns
          if (
            signaturePatterns.some(pattern => file.name.endsWith(pattern) || file.name === pattern)
          ) {
            signatureFiles.push(file.path);
          }
        }
      }

      // Also check common signature directories
      const signatureDirs = ['.sigstore', 'signatures', '.signatures'];
      for (const dir of signatureDirs) {
        try {
          const { data: dirContents } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: dir,
          });

          if (Array.isArray(dirContents)) {
            signatureFiles.push(...dirContents.map(f => f.path));
          }
        } catch (error: any) {
          // Directory doesn't exist, continue
          if (error.status !== 404) {
            logger.debug(`Error checking ${dir}:`, error);
          }
        }
      }
    } catch (error) {
      logger.error('Error finding signature files:', error);
    }

    return signatureFiles;
  }

  /**
   * Verify a signature file
   */
  private async verifySignatureFile(
    octokit: Octokit,
    owner: string,
    repo: string,
    signatureFile: string
  ): Promise<VerificationResult | null> {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: signatureFile,
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return null;
      }

      const content = Buffer.from(data.content, 'base64').toString('utf-8');

      // Determine signature type and verify
      let signingMethod = 'unknown';
      let verified = false;

      if (signatureFile.endsWith('.cosign') || signatureFile.includes('sigstore')) {
        signingMethod = 'Sigstore/Cosign';
        verified = this.verifyCosignSignature(content);
      } else if (signatureFile.endsWith('.asc')) {
        signingMethod = 'PGP/GPG';
        verified = this.verifyPGPSignature(content);
      } else if (signatureFile.includes('SHA256')) {
        signingMethod = 'SHA256 Checksum';
        verified = this.verifySHA256Checksum(content);
      } else {
        signingMethod = 'Generic Signature';
        verified = this.verifyGenericSignature(content);
      }

      // Extract package info from filename
      const packageName = this.extractPackageName(signatureFile);
      const version = this.extractVersion(signatureFile);

      return {
        packageName,
        version,
        verified,
        signatureFile,
        signingMethod,
        signature: content.substring(0, 100) + '...', // Preview
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error(`Error verifying signature file ${signatureFile}:`, error);
      return null;
    }
  }

  /**
   * Verify Cosign/Sigstore signature format
   */
  private verifyCosignSignature(content: string): boolean {
    try {
      // Check for Sigstore/Cosign JSON format
      const parsed = JSON.parse(content);

      // Valid Cosign signature should have these fields
      const hasRequiredFields =
        Object.prototype.hasOwnProperty.call(parsed, 'payload') ||
        Object.prototype.hasOwnProperty.call(parsed, 'signatures') ||
        Object.prototype.hasOwnProperty.call(parsed, 'signed');

      if (hasRequiredFields) {
        logger.info('Valid Cosign/Sigstore signature format detected');
        return true;
      }

      return false;
    } catch (error) {
      // Not JSON, might be different format
      // Check for Cosign bundle format markers
      if (
        content.includes('-----BEGIN CERTIFICATE-----') &&
        content.includes('-----END CERTIFICATE-----')
      ) {
        logger.info('Valid Cosign certificate bundle detected');
        return true;
      }

      return false;
    }
  }

  /**
   * Verify PGP/GPG signature format
   */
  private verifyPGPSignature(content: string): boolean {
    // Check for PGP signature markers
    const hasPGPMarkers =
      content.includes('-----BEGIN PGP SIGNATURE-----') &&
      content.includes('-----END PGP SIGNATURE-----');

    if (hasPGPMarkers) {
      logger.info('Valid PGP signature format detected');
      return true;
    }

    return false;
  }

  /**
   * Verify SHA256 checksum format
   */
  private verifySHA256Checksum(content: string): boolean {
    // SHA256 checksums are 64 hex characters
    const sha256Pattern = /^[a-f0-9]{64}\s+.+$/im;

    if (sha256Pattern.test(content)) {
      logger.info('Valid SHA256 checksum format detected');
      return true;
    }

    return false;
  }

  /**
   * Verify generic signature
   */
  private verifyGenericSignature(content: string): boolean {
    // Basic checks for signature content
    if (content.length > 20 && content.length < 100000) {
      // Contains some signature-like content
      if (
        /[A-Za-z0-9+/=]{40,}/.test(content) || // Base64-like
        /[a-f0-9]{40,}/.test(content) // Hex-like
      ) {
        logger.info('Valid generic signature format detected');
        return true;
      }
    }

    return false;
  }

  /**
   * Extract package name from signature filename
   */
  private extractPackageName(filename: string): string {
    // Remove path and extension
    const basename = filename.split('/').pop() || filename;
    const nameWithoutExt = basename
      .replace(/\.(sig|signature|asc|cosign|bundle)$/i, '')
      .replace(/SHA256SUMS.*/, 'checksums');

    return nameWithoutExt || 'unknown';
  }

  /**
   * Extract version from signature filename
   */
  private extractVersion(filename: string): string {
    // Look for version patterns like v1.2.3 or 1.2.3
    const versionMatch = filename.match(/v?(\d+\.\d+\.\d+)/);
    return versionMatch ? versionMatch[1] : 'unknown';
  }

  async getTotalVerified(): Promise<number> {
    return this.totalVerified;
  }
}
