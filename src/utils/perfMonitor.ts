import { logger } from './logger';

class PerfMonitor {
  private activeTimers: Map<string, number> = new Map();

  startTimer(id: string): void {
    this.activeTimers.set(id, Date.now());
    logger.debug(`PERF: Timer started for [${id}]`);
  }

  stopTimer(id: string, metadata?: Record<string, any>): void {
    const startTime = this.activeTimers.get(id);
    if (startTime) {
      const duration = Date.now() - startTime;
      this.activeTimers.delete(id);
      logger.info(
        `PERF: Timer [${id}] completed in ${duration}ms`,
        metadata ? JSON.stringify(metadata) : ''
      );
    } else {
      logger.warn(`PERF: Attempted to stop timer [${id}] but it was not started.`);
    }
  }

  // Helper to wrap async functions
  async measureAsync<T>(
    id: string,
    operation: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> {
    this.startTimer(id);
    try {
      const result = await operation();
      this.stopTimer(id, { ...metadata, status: 'success' });
      return result;
    } catch (error) {
      this.stopTimer(id, { ...metadata, status: 'error' });
      throw error;
    }
  }
}

export const perfMonitor = new PerfMonitor();
