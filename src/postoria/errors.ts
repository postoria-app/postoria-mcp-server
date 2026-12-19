import type { PublicApiErrorResponse } from './types.js';

function readSeconds(value: string | null) {
  if (!value || !/^\d+$/.test(value)) {
    return undefined;
  }
  const seconds = Number(value);
  return Number.isSafeInteger(seconds) ? seconds : undefined;
}

export class PostoriaApiError extends Error {
  public readonly status: number;
  public readonly requestId?: string;
  public readonly code?: string;
  public readonly param?: string | null;
  public readonly details?: unknown;
  public readonly retryAfterSeconds?: number;
  public readonly rateLimitReset?: number;

  constructor(
    status: number,
    responseText: string,
    parsed?: PublicApiErrorResponse,
    headers?: Headers,
  ) {
    const message =
      parsed?.error?.message || responseText || `Postoria API request failed (${status})`;
    super(message);
    this.name = 'PostoriaApiError';
    this.status = status;
    this.requestId = parsed?.error?.request_id;
    this.code = parsed?.error?.code;
    this.param = parsed?.error?.param;
    this.details = parsed?.error?.details;
    if (status === 429 && headers) {
      this.retryAfterSeconds = readSeconds(headers.get('Retry-After'));
      this.rateLimitReset = readSeconds(headers.get('X-RateLimit-Reset'));
    }
  }

  toJSON() {
    return {
      name: this.name,
      status: this.status,
      code: this.code,
      message: this.message,
      param: this.param,
      details: this.details,
      request_id: this.requestId,
      retry_after_seconds: this.retryAfterSeconds,
      rate_limit_reset: this.rateLimitReset,
    };
  }
}

export function formatUnknownError(error: unknown) {
  if (error instanceof PostoriaApiError) {
    return JSON.stringify(error.toJSON(), null, 2);
  }

  if (error instanceof Error) {
    return JSON.stringify(
      {
        name: error.name,
        message: error.message,
      },
      null,
      2,
    );
  }

  return JSON.stringify({ message: String(error) }, null, 2);
}
