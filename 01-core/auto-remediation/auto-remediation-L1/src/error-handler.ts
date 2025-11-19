/**
 * Centralized error handling for Auto-Remediation Engine
 */

import { logger } from './logger';

export class RemediationError extends Error {
  constructor(
    message: string,
    public code: string,
    public recoverable: boolean = true,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = 'RemediationError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class GitHubAPIError extends RemediationError {
  constructor(
    message: string,
    public statusCode?: number,
    context?: Record<string, any>
  ) {
    super(message, 'GITHUB_API_ERROR', true, context);
    this.name = 'GitHubAPIError';
  }
}

export class ConfigurationError extends RemediationError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, 'CONFIGURATION_ERROR', false, context);
    this.name = 'ConfigurationError';
  }
}

export class FixApplicationError extends RemediationError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, 'FIX_APPLICATION_ERROR', true, context);
    this.name = 'FixApplicationError';
  }
}

export class ErrorHandler {
  static handle(error: unknown, context?: Record<string, any>): void {
    if (error instanceof RemediationError) {
      logger.error(`[${error.code}] ${error.message}`, error, {
        ...context,
        ...error.context,
        recoverable: error.recoverable,
      });

      if (!error.recoverable) {
        throw error;
      }
    } else if (error instanceof Error) {
      logger.error(`Unexpected error: ${error.message}`, error, context);
    } else {
      logger.error(`Unknown error: ${String(error)}`, undefined, context);
    }
  }

  static async retry<T>(
    fn: () => Promise<T>,
    options: {
      maxRetries?: number;
      delay?: number;
      backoff?: number;
      onRetry?: (attempt: number, error: Error) => void;
    } = {}
  ): Promise<T> {
    const { maxRetries = 3, delay = 1000, backoff = 2, onRetry } = options;

    let lastError: Error | undefined;
    let currentDelay = delay;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < maxRetries) {
          logger.warn(`Attempt ${attempt} failed, retrying in ${currentDelay}ms...`, {
            error: lastError.message,
          });

          if (onRetry) {
            onRetry(attempt, lastError);
          }

          await new Promise(resolve => setTimeout(resolve, currentDelay));
          currentDelay *= backoff;
        }
      }
    }

    throw new RemediationError(
      `Failed after ${maxRetries} attempts: ${lastError?.message}`,
      'MAX_RETRIES_EXCEEDED',
      false,
      { lastError: lastError?.message }
    );
  }

  static isRecoverable(error: unknown): boolean {
    if (error instanceof RemediationError) {
      return error.recoverable;
    }

    // Network errors are generally recoverable
    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      return (
        message.includes('network') ||
        message.includes('timeout') ||
        message.includes('econnrefused') ||
        message.includes('rate limit')
      );
    }

    return false;
  }

  static sanitizeError(error: unknown): Record<string, any> {
    if (error instanceof RemediationError) {
      return {
        name: error.name,
        message: error.message,
        code: error.code,
        recoverable: error.recoverable,
        context: error.context,
      };
    }

    if (error instanceof Error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack?.split('\n').slice(0, 5).join('\n'),
      };
    }

    return {
      error: String(error),
    };
  }
}

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection', reason instanceof Error ? reason : undefined, {
    reason: String(reason),
    promise,
  });
});

process.on('uncaughtException', error => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});
