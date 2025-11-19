/**
 * SEC Adapter - Securities and Exchange Commission
 * 
 * Adapter for submitting filings to the SEC EDGAR system.
 * Supports forms: 10-K, 10-Q, 8-K, etc.
 */

import {
  BaseAdapter,
  AgencyConfig,
  RegulatoryRequest,
  RegulatoryResponse,
  ValidationResult,
  HttpClient,
} from './base-adapter';

export interface SECFilingRequest extends RegulatoryRequest {
  type: 'sec_filing';
  data: {
    form: '10-K' | '10-Q' | '8-K' | 'S-1' | 'DEF 14A';
    cik: string; // Central Index Key
    companyName: string;
    fiscalYear?: string;
    fiscalPeriod?: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'FY';
    filingDate: string;
    documents: {
      type: string;
      name: string;
      content: string;
      mimeType: string;
    }[];
    signatories: {
      name: string;
      title: string;
      date: string;
    }[];
  };
}

/**
 * SEC Adapter Implementation
 */
export class SECAdapter extends BaseAdapter {
  private httpClient: HttpClient;

  constructor(config: AgencyConfig) {
    super(config);
    this.httpClient = new HttpClient(config.timeout);
  }

  /**
   * Validate SEC filing request
   */
  protected async validate(
    request: RegulatoryRequest
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Type check
    if (request.type !== 'sec_filing') {
      errors.push(`Invalid request type: ${request.type}`);
      return { valid: false, errors, warnings };
    }

    const secRequest = request as SECFilingRequest;

    // Validate CIK
    if (!secRequest.data.cik || !/^\d{10}$/.test(secRequest.data.cik)) {
      errors.push('Invalid CIK: must be 10 digits');
    }

    // Validate form type
    const validForms = ['10-K', '10-Q', '8-K', 'S-1', 'DEF 14A'];
    if (!validForms.includes(secRequest.data.form)) {
      errors.push(`Invalid form type: ${secRequest.data.form}`);
    }

    // Validate documents
    if (!secRequest.data.documents || secRequest.data.documents.length === 0) {
      errors.push('At least one document is required');
    }

    // Validate signatories
    if (!secRequest.data.signatories || secRequest.data.signatories.length === 0) {
      warnings.push('No signatories provided');
    }

    // Form-specific validations
    if (secRequest.data.form === '10-K' || secRequest.data.form === '10-Q') {
      if (!secRequest.data.fiscalYear) {
        errors.push('Fiscal year is required for periodic reports');
      }
      if (secRequest.data.form === '10-Q' && !secRequest.data.fiscalPeriod) {
        errors.push('Fiscal period is required for 10-Q filings');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Transform to SEC EDGAR format
   */
  protected async transform(
    request: RegulatoryRequest
  ): Promise<Record<string, any>> {
    const secRequest = request as SECFilingRequest;

    // Transform to SEC XML format
    return {
      edgarSubmission: {
        headerData: {
          submissionType: secRequest.data.form,
          filerCik: secRequest.data.cik,
          filerName: secRequest.data.companyName,
          filingDate: secRequest.data.filingDate,
          fiscalYear: secRequest.data.fiscalYear,
          fiscalPeriod: secRequest.data.fiscalPeriod,
        },
        documentData: secRequest.data.documents.map(doc => ({
          type: doc.type,
          filename: doc.name,
          description: `${secRequest.data.form} filing document`,
          content: doc.content,
          mimeType: doc.mimeType,
        })),
        signatoryData: secRequest.data.signatories.map(sig => ({
          name: sig.name,
          title: sig.title,
          signatureDate: sig.date,
        })),
        metadata: {
          requestId: request.id,
          submittedBy: request.metadata?.submittedBy,
          correlationId: request.metadata?.correlationId,
        },
      },
    };
  }

  /**
   * Transform SEC response to internal format
   */
  protected async transformResponse(response: any): Promise<RegulatoryResponse> {
    return {
      id: this.generateResponseId(),
      requestId: response.requestId || '',
      status: this.mapStatus(response.status),
      data: {
        accessionNumber: response.accessionNumber,
        filingDate: response.filingDate,
        acceptanceDateTime: response.acceptanceDateTime,
        confirmationNumber: response.confirmationNumber,
      },
      warnings: response.warnings || [],
      metadata: {
        respondedAt: new Date(),
        agencyReferenceId: response.accessionNumber,
      },
    };
  }

  /**
   * Map SEC status to internal status
   */
  private mapStatus(secStatus: string): RegulatoryResponse['status'] {
    const statusMap: Record<string, RegulatoryResponse['status']> = {
      'ACCEPTED': 'success',
      'REJECTED': 'rejected',
      'PENDING': 'pending',
      'FAILED': 'failure',
    };

    return statusMap[secStatus] || 'failure';
  }

  /**
   * Authenticate with SEC EDGAR
   */
  protected async authenticate(): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'User-Agent': 'RegulatoryProxy/1.0',
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };

    // Handle different auth types
    switch (this.config.authType) {
      case 'api-key':
        if (this.config.credentials?.apiKey) {
          headers['X-API-Key'] = this.config.credentials.apiKey;
        }
        break;

      case 'oauth2': {
        // Implement OAuth2 token retrieval
        const token = await this.getOAuth2Token();
        headers['Authorization'] = `Bearer ${token}`;
        break;
      }

      case 'certificate':
        // Certificate-based auth is handled at TLS level
        headers['X-Client-Cert'] = 'present';
        break;

      case 'basic':
        if (this.config.credentials?.username && this.config.credentials?.password) {
          const credentials = Buffer.from(
            `${this.config.credentials.username}:${this.config.credentials.password}`
          ).toString('base64');
          headers['Authorization'] = `Basic ${credentials}`;
        }
        break;
    }

    return headers;
  }

  /**
   * Get OAuth2 token
   */
  private async getOAuth2Token(): Promise<string> {
    // In production, implement proper OAuth2 flow
    // This is a simplified placeholder
    
    if (!this.config.credentials?.clientId || !this.config.credentials?.clientSecret) {
      throw new Error('OAuth2 credentials not configured');
    }

    // Request token from OAuth2 provider
    const tokenResponse = await this.httpClient.post(
      `${this.config.endpoint}/oauth/token`,
      {
        grant_type: 'client_credentials',
        client_id: this.config.credentials.clientId,
        client_secret: this.config.credentials.clientSecret,
      }
    );

    return tokenResponse.data.access_token;
  }

  /**
   * Send filing request to SEC
   */
  protected async sendRequest(
    data: Record<string, any>,
    headers: Record<string, string>
  ): Promise<any> {
    return this.retryRequest(async () => {
      const response = await this.httpClient.post(
        `${this.config.endpoint}/submissions`,
        data,
        headers
      );

      if (response.status !== 200 && response.status !== 201) {
        throw new Error(`SEC API error: ${response.status}`);
      }

      return response.data;
    });
  }

  /**
   * Check filing status
   */
  protected async sendStatusRequest(
    referenceId: string,
    headers: Record<string, string>
  ): Promise<RegulatoryResponse> {
    const response = await this.httpClient.get(
      `${this.config.endpoint}/submissions/${referenceId}`,
      headers
    );

    return this.transformResponse(response.data);
  }

  /**
   * Retrieve a filed document
   */
  async retrieveFiling(accessionNumber: string): Promise<any> {
    const headers = await this.authenticate();
    
    const response = await this.httpClient.get(
      `${this.config.endpoint}/filings/${accessionNumber}`,
      headers
    );

    await this.audit({
      type: 'FILING_RETRIEVAL',
      agency: this.config.name,
      timestamp: new Date(),
      data: { accessionNumber },
    });

    return response.data;
  }

  /**
   * Search for company filings
   */
  async searchFilings(cik: string, formType?: string): Promise<any[]> {
    const headers = await this.authenticate();
    
    const params = new URLSearchParams({
      cik,
      ...(formType && { type: formType }),
    });

    const response = await this.httpClient.get(
      `${this.config.endpoint}/filings/search?${params.toString()}`,
      headers
    );

    await this.audit({
      type: 'FILING_SEARCH',
      agency: this.config.name,
      timestamp: new Date(),
      data: { cik, formType },
    });

    return response.data;
  }
}

/**
 * SEC Adapter Factory
 */
export function createSECAdapter(config: Partial<AgencyConfig> = {}): SECAdapter {
  const defaultConfig: AgencyConfig = {
    name: 'sec',
    type: 'securities-commission',
    endpoint: 'https://api.sec.gov',
    authType: 'api-key',
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000,
  };

  return new SECAdapter({ ...defaultConfig, ...config });
}
