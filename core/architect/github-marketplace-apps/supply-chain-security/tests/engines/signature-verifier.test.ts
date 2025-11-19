/**
 * Signature Verifier Tests
 *
 * Tests signature verification for multiple formats
 */

import { SignatureVerifier } from '../../src/engines/signature-verifier';
import { Octokit } from 'octokit';

describe('SignatureVerifier', () => {
  let verifier: SignatureVerifier;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    verifier = new SignatureVerifier();
    mockOctokit = {
      rest: {
        repos: {
          getContent: jest.fn(),
        },
      },
    } as any;
  });

  describe('Signature File Detection', () => {
    it('should detect .sig signature files', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'package.tar.gz', path: 'package.tar.gz' },
            { type: 'file', name: 'package.tar.gz.sig', path: 'package.tar.gz.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('signature content').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].signatureFile).toBe('package.tar.gz.sig');
    });

    it('should detect .asc PGP signature files', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'release.tar.gz.asc', path: 'release.tar.gz.asc' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(`
-----BEGIN PGP SIGNATURE-----

iQIzBAABCAAdFiEE...signature...
-----END PGP SIGNATURE-----
            `).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results.length).toBe(1);
      expect(results[0].signingMethod).toBe('PGP/GPG');
      expect(results[0].verified).toBe(true);
    });

    it('should detect Cosign signature files', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'image.sig.cosign', path: 'image.sig.cosign' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(JSON.stringify({
              payload: 'base64encodedpayload',
              signatures: [{ signature: 'sig1' }],
            })).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results.length).toBe(1);
      expect(results[0].signingMethod).toBe('Sigstore/Cosign');
      expect(results[0].verified).toBe(true);
    });

    it('should detect SHA256SUMS files', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'SHA256SUMS', path: 'SHA256SUMS' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(
              'a1b2c3d4e5f6789012345678901234567890123456789012345678901234abcd  package.tar.gz'
            ).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results.length).toBe(1);
      expect(results[0].signingMethod).toBe('SHA256 Checksum');
      expect(results[0].verified).toBe(true);
    });

    it('should check signature directories', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [], // No files in root
        } as any)
        .mockRejectedValueOnce({ status: 404 }) // No .sigstore
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app.sig', path: 'signatures/app.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('signature content here').toString('base64'),
          },
        } as any);

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results.length).toBe(1);
      expect(results[0].signatureFile).toBe('signatures/app.sig');
    });
  });

  describe('Cosign/Sigstore Signature Verification', () => {
    it('should verify valid Cosign JSON signature', async () => {
      const cosignSignature = {
        payload: 'eyJjcml0aWNhbCI6eyJpZGVudGl0eSI6eyJkb2NrZXItcmVmZXJlbmNlIjoidGVzdCJ9fX0=',
        signatures: [
          {
            signature: 'MEQCIGjkKO...',
            keyid: 'SHA256:abc123',
          },
        ],
      };

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app.cosign', path: 'app.cosign' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(JSON.stringify(cosignSignature)).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(true);
      expect(results[0].signingMethod).toBe('Sigstore/Cosign');
    });

    it('should verify Cosign certificate bundle', async () => {
      const certBundle = `
-----BEGIN CERTIFICATE-----
MIIBkTCCATegAwIBAgIUNm9K...certificate...
-----END CERTIFICATE-----
      `;

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app.bundle', path: 'app.bundle' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(certBundle).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(true);
      expect(results[0].signingMethod).toBe('Sigstore/Cosign');
    });

    it('should reject invalid Cosign signature format', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'invalid.cosign', path: 'invalid.cosign' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('not a valid cosign signature').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(false);
    });
  });

  describe('PGP/GPG Signature Verification', () => {
    it('should verify valid PGP signature', async () => {
      const pgpSignature = `
-----BEGIN PGP SIGNATURE-----

iQIzBAABCAAdFiEEQz4E9V+R/Q7UNXpUJL8G7y4Z0gAFAmQH5YcACgkQJL8G7y4Z
0gBxqQ//VZJHqRa9...
-----END PGP SIGNATURE-----
      `;

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'release.asc', path: 'release.asc' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(pgpSignature).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(true);
      expect(results[0].signingMethod).toBe('PGP/GPG');
    });

    it('should reject invalid PGP signature', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'invalid.asc', path: 'invalid.asc' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('not a pgp signature').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(false);
    });
  });

  describe('SHA256 Checksum Verification', () => {
    it('should verify valid SHA256 checksum format', async () => {
      const checksumFile = `
a1b2c3d4e5f67890123456789012345678901234567890123456789012345678  package-1.0.0.tar.gz
b2c3d4e5f6789012345678901234567890123456789012345678901234567890  package-1.0.0.zip
      `.trim();

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'SHA256SUMS', path: 'SHA256SUMS' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(checksumFile).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(true);
      expect(results[0].signingMethod).toBe('SHA256 Checksum');
    });

    it('should reject invalid SHA256 format', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'SHA256SUMS', path: 'SHA256SUMS' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('invalid checksum format').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(false);
    });
  });

  describe('Generic Signature Verification', () => {
    it('should verify base64-like signatures', async () => {
      const base64Signature = 'SGVsbG8gd29ybGQhIFRoaXMgaXMgYSBiYXNlNjQgZW5jb2RlZCBzaWduYXR1cmUgdGhhdCBpcyBsb25nIGVub3VnaA==';

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app.signature', path: 'app.signature' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(base64Signature).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(true);
      expect(results[0].signingMethod).toBe('Generic Signature');
    });

    it('should verify hex-encoded signatures', async () => {
      const hexSignature = 'a1b2c3d4e5f67890123456789012345678901234567890abcdef';

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app.sig', path: 'app.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(hexSignature).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(true);
      expect(results[0].signingMethod).toBe('Generic Signature');
    });

    it('should reject too short signatures', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'short.sig', path: 'short.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('short').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].verified).toBe(false);
    });
  });

  describe('Package Name and Version Extraction', () => {
    it('should extract package name from signature filename', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'my-app-v1.2.3.sig', path: 'my-app-v1.2.3.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('a'.repeat(50)).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].packageName).toBe('my-app-v1.2.3');
      expect(results[0].version).toBe('1.2.3');
    });

    it('should extract version from filename', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'package-2.5.10.tar.gz.asc', path: 'package-2.5.10.tar.gz.asc' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('-----BEGIN PGP SIGNATURE-----\ntest\n-----END PGP SIGNATURE-----').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].version).toBe('2.5.10');
    });

    it('should handle filenames without version', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'SIGNATURE', path: 'SIGNATURE' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('a'.repeat(50)).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].version).toBe('unknown');
    });
  });

  describe('Verification Results', () => {
    it('should include signature preview in results', async () => {
      const longSignature = 'a'.repeat(200);

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app.sig', path: 'app.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(longSignature).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].signature).toBeDefined();
      expect(results[0].signature!.length).toBeLessThanOrEqual(103); // 100 + '...'
    });

    it('should include timestamp in results', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app.sig', path: 'app.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('a'.repeat(50)).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results[0].timestamp).toBeDefined();
      expect(new Date(results[0].timestamp!)).toBeInstanceOf(Date);
    });
  });

  describe('Error Handling', () => {
    it('should handle repositories with no signatures', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'README.md', path: 'README.md' },
            { type: 'file', name: 'package.json', path: 'package.json' },
          ],
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results).toEqual([]);
    });

    it('should handle API errors gracefully', async () => {
      mockOctokit.rest.repos.getContent.mockRejectedValue(new Error('API Error'));

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results).toEqual([]);
    });

    it('should skip non-file entries', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'dir', name: 'signatures', path: 'signatures' },
            { type: 'file', name: 'app.sig', path: 'app.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('a'.repeat(50)).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results.length).toBe(1);
    });

    it('should handle malformed signature files', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'corrupt.sig', path: 'corrupt.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'nested.sig', path: 'corrupt.sig/nested.sig' },
          ],
        } as any) // Return array instead of file
        .mockRejectedValue({ status: 404 });

      const results = await verifier.verify(mockOctokit, 'test-owner', 'test-repo');

      expect(results).toEqual([]);
    });
  });

  describe('Stats Tracking', () => {
    it('should track total verified signatures', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: [
            { type: 'file', name: 'app1.sig', path: 'app1.sig' },
            { type: 'file', name: 'app2.sig', path: 'app2.sig' },
          ],
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('a'.repeat(50)).toString('base64'),
          },
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('b'.repeat(50)).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const before = await verifier.getTotalVerified();
      await verifier.verify(mockOctokit, 'test-owner', 'test-repo');
      const after = await verifier.getTotalVerified();

      expect(after).toBe(before + 2);
    });
  });
});
