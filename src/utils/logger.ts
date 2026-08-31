import { ENV } from '../config/env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class Logger {
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(level: LogLevel, message: string): string {
    return `[${this.getTimestamp()}] [${level.toUpperCase()}] ${message}`;
  }

  debug(message: string, ...optionalParams: any[]): void {
    if (ENV.enableLogging && ENV.environment !== 'production') {
      console.log(this.formatMessage('debug', message), ...optionalParams);
    }
  }

  info(message: string, ...optionalParams: any[]): void {
    if (ENV.enableLogging) {
      console.info(this.formatMessage('info', message), ...optionalParams);
    }
  }

  warn(message: string, ...optionalParams: any[]): void {
    if (ENV.enableLogging) {
      console.warn(this.formatMessage('warn', message), ...optionalParams);
    }
  }

  error(message: string, error?: any, ...optionalParams: any[]): void {
    if (ENV.enableLogging) {
      console.error(this.formatMessage('error', message), error, ...optionalParams);
    }
  }
}

export const logger = new Logger();
