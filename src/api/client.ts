import { ENV } from '../config/env';
import { logger } from '../utils/logger';

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

// Global session timer simulator
let sessionStartTime = Date.now();

export const resetSession = () => {
  sessionStartTime = Date.now();
  logger.info('API: Session has been reset.');
};

export const simulateApiCall = async <T>(
  actionName: string,
  execute: () => T
): Promise<ApiResponse<T>> => {
  logger.debug(`API: Starting simulated request: ${actionName}`);

  // 1. Simulate Latency
  if (ENV.mockNetworkDelayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, ENV.mockNetworkDelayMs));
  }

  // 2. Simulate Session Expiry
  if (Date.now() - sessionStartTime > ENV.sessionExpiryMs) {
    logger.warn(`API: Request failed due to session expiration: ${actionName}`);
    return {
      status: 401,
      error: 'UNAUTHORIZED_SESSION_EXPIRED',
    };
  }

  // 3. Simulate Random Transient Failures
  if (Math.random() < ENV.mockFailureRate) {
    logger.warn(`API: Request failed due to simulated transient error: ${actionName}`);
    // Alternate between Timeout (504) and Internal Error (500)
    const errStatus = Math.random() > 0.5 ? 504 : 500;
    const errMsg = errStatus === 504 ? 'Request Timeout' : 'Internal Server Error';
    return {
      status: errStatus,
      error: errMsg,
    };
  }

  try {
    const result = execute();
    logger.debug(`API: Request successful: ${actionName}`);
    return {
      status: 200,
      data: result,
    };
  } catch (error: any) {
    logger.error(`API: Request failed internally: ${actionName}`, error);
    return {
      status: 500,
      error: error?.message || 'Unknown Server Error',
    };
  }
};
