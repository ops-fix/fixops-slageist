/**
 * Base Adapter - Regulatory Agency Proxy Data Plane
 * 
 * Abstract base class for all regulatory agency adapters.
 * Provides common functionality for API communication, validation, and audit.
 */

export interface AgencyConfig {
  name: string;
  type: string;
  endpoint: string;
  authType: 'oauth2' | 'api-key' | 'certificate' | 'basic';
  credentials?: {
    apiKey?: string;
    clientId?: string;
    clientSecret?: string;
    username?: string;
    password?: string;
    certificatePath?: string;
  };
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

export interface RegulatoryRequest {
  id: string;
  type: string;
  agency: string;
  data: Record<string, any>;
  metadata?: {
    submittedBy?: string;
    submittedAt?: Date;
    correlationId?: string;
  };
}

export interface RegulatoryResponse {
  id: string;
  requestId: string;
  status: 'success' | 'failure' | 'pending' | 'rejected';
  data?: Record<string, any>;
  errors?: string[];
  warnings?: string[];
  metadata: {
    respondedAt: Date;
    processingTime?: number;
    agencyReferenceId?: string;
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface AuditEvent {
  type: string;
  agency: string;
  timestamp: Date;
  requestId?: string;
  responseId?: string;
  data?: Record<string, any>;
  error?: Error;
}

/**
 * Base Adapter Abstract Class
 */
export abstract class BaseAdapter {
  protected config: AgencyConfig;
  protected auditLog: AuditEvent[] = [];

  constructor(config: AgencyConfig) {
    this.config = config;
  }

  /**
   * Submit a regulatory request to the agency
   */
  async submit(request: RegulatoryRequest): Promise<RegulatoryResponse> {
    const startTime = Date.now();
    
    try {
      // 1. Pre-submission validation
      const validationResult = await this.validate(request);
      if (!validationResult.valid) {
        return this.createErrorResponse(
          request,
          validationResult.errors,
          validationResult.warnings
        );
      }

      // 2. Transform to agency format
      const transformed = await this.transform(request);

      // 3. Authenticate
      const authHeaders = await this.authenticate();

      // 4. Submit to agency
      const response = await this.sendRequest(transformed, authHeaders);

      // 5. Transform response
      const transformedResponse = await this.transformResponse(response);

      // 6. Audit the submission
      await this.audit({
        type: 'SUBMISSION_SUCCESS',
        agency: this.config.name,
        timestamp: new Date(),
        requestId: request.id,
        responseId: transformedResponse.id,
        data: { request, response: transformedResponse },
      });

      // Calculate processing time
      transformedResponse.metadata.processingTime = Date.now() - startTime;

      return transformedResponse;

    } catch (error) {
      // Audit the failure
      await this.audit({
        type: 'SUBMISSION_FAILURE',
        agency: this.config.name,
        timestamp: new Date(),
        requestId: request.id,
        error: error as Error,
      });

      throw error;
    }
  }

  /**
   * Check the status of a previous submission
   */
  async checkStatus(referenceId: string): Promise<RegulatoryResponse> {
    try {
      const authHeaders = await this.authenticate();
      const response = await this.sendStatusRequest(referenceId, authHeaders);
      
      await this.audit({
        type: 'STATUS_CHECK',
        agency: this.config.name,
        timestamp: new Date(),
        data: { referenceId, status: response.status },
      });

      return response;

    } catch (error) {
      await this.audit({
        type: 'STATUS_CHECK_FAILURE',
        agency: this.config.name,
        timestamp: new Date(),
        error: error as Error,
      });

      throw error;
    }
  }

  /**
   * Validate the request before submission
   */
  protected abstract validate(
    request: RegulatoryRequest
  ): Promise<ValidationResult>;

  /**
   * Transform internal request to agency-specific format
   */
  protected abstract transform(
    request: RegulatoryRequest
  ): Promise<Record<string, any>>;

  /**
   * Transform agency response to internal format
   */
  protected abstract transformResponse(
    response: any
  ): Promise<RegulatoryResponse>;

  /**
   * Authenticate with the agency
   */
  protected abstract authenticate(): Promise<Record<string, string>>;

  /**
   * Send request to agency API
   */
  protected abstract sendRequest(
    data: Record<string, any>,
    headers: Record<string, string>
  ): Promise<any>;

  /**
   * Send status check request
   */
  protected abstract sendStatusRequest(
    referenceId: string,
    headers: Record<string, string>
  ): Promise<RegulatoryResponse>;

  /**
   * Audit an event
   */
  protected async audit(event: AuditEvent): Promise<void> {
    this.auditLog.push(event);
    
    // In production, persist to audit storage
    // eslint-disable-next-line no-console$'
'    console.log('[ADAPTER_AUDIT]', {
      adapter: this.config.name,
      ...event,
    });
  }

  /**
   * Create an error response
   */
  protected createErrorResponse(
    request: RegulatoryRequest,
    errors: string[],
    warnings: string[] = []
  ): RegulatoryResponse {
    return {
      id: this.generateResponseId(),
      requestId: request.id,
      status: 'failure',
      errors,
      warnings,
      metadata: {
        respondedAt: new Date(),
      },
    };
  }

  /**
   * Generate a unique response ID
   */
  protected generateResponseId(): string {
    return `resp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Retry logic for failed requests
   */
  protected async retryRequest<T>(
    operation: () => Promise<T>,
    attempts: number = this.config.retryAttempts || 3,
    delay: number = this.config.retryDelay || 1000
  ): Promise<T> {
    for (let i = 0; i < attempts; i++) {
      try {
        return await operation();
      } catch (error) {
        if (i === attempts - 1) {
          throw error;
        }
        
        await this.sleep(delay);
        delay *= 2; // Exponential backoff
      }
    }
    
    throw new Error('Retry attempts exhausted');
  }

  /**
   * Sleep helper
   */
  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get adapter configuration
   */
  getConfig(): AgencyConfig {
    return { ...this.config };
  }

  /**
   * Get audit log
   */
  getAuditLog(): AuditEvent[] {
    return [...this.auditLog];
  }

  /**
   * Clear audit log
   */
  clearAuditLog(): void {
    this.auditLog = [];
  }
}

/**
 * HTTP Client Helper
 */
export class HttpClient {
  private timeout: number;

  constructor(timeout: number = 30000) {
    this.timeout = timeout;
  }

  async get(
    url: string,
    headers: Record<string, string> = {}
  ): Promise<any> {
    // In production, use a proper HTTP client like axios or fetch
    // eslint-disable-next-line no-console$'
'    console.log('[HTTP GET]', url, headers);
    return { status: 200, data: {} };
  }

  async post(
    url: string,
    data: any,
    headers: Record<string, string> = {}
  ): Promise<any> {
    // In production, use a proper HTTP client
    // eslint-disable-next-line no-console$'
'    console.log('[HTTP POST]', url, data, headers);
    return { status: 200, data: {} };
  }

  async put(
    url: string,
    data: any,
    headers: Record<string, string> = {}
  ): Promise<any> {
    // In production, use a proper HTTP client
    // eslint-disable-next-line no-console$'
'    console.log('[HTTP PUT]', url, data, headers);
    return { status: 200, data: {} };
  }

  async delete(
    url: string,
    headers: Record<string, string> = {}
  ): Promise<any> {
    // In production, use a proper HTTP client
    // eslint-disable-next-line no-console$'
'    console.log('[HTTP DELETE]', url, headers);
    return { status: 200, data: {} };
  }
}
