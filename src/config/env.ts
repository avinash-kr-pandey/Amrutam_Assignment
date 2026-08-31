export interface EnvConfig {
  environment: 'development' | 'staging' | 'production' | 'test';
  apiBaseUrl: string;
  enableLogging: boolean;
  mockNetworkDelayMs: number;
  mockFailureRate: number; // 0 to 1, e.g. 0.05 for 5% failure rate
  sessionExpiryMs: number; // Simulate session expiration after inactivity
  enableMockTimeout: boolean;
}

export const ENV: EnvConfig = {
  environment: 'development',
  apiBaseUrl: 'https://api.amrutam.co/v1',
  enableLogging: true,
  mockNetworkDelayMs: 600, // 600ms default latency
  mockFailureRate: 0.05, // 5% transient failure rate for reliability demonstration
  sessionExpiryMs: 600000, // 10 minutes session expiration
  enableMockTimeout: false,
};
