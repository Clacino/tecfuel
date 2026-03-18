type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  error?: Error;
}

const IS_DEV = __DEV__;
const IS_PRODUCTION = !__DEV__;

class Logger {
  private queue: LogEntry[] = [];
  private maxQueueSize = 100;

  private shouldLog(level: LogLevel): boolean {
    if (IS_DEV) {
      return true;
    }

    if (IS_PRODUCTION) {
      return level === 'warn' || level === 'error';
    }

    return false;
  }

  private formatMessage(entry: LogEntry): string {
    const parts = [
      `[${entry.timestamp}]`,
      `[${entry.level.toUpperCase()}]`,
      entry.message,
    ];

    if (entry.context) {
      parts.push(JSON.stringify(entry.context));
    }

    if (entry.error) {
      parts.push(`Error: ${entry.error.message}`);
      if (entry.error.stack) {
        parts.push(entry.error.stack);
      }
    }

    return parts.join(' ');
  }

  private addToQueue(entry: LogEntry): void {
    this.queue.push(entry);

    if (this.queue.length > this.maxQueueSize) {
      this.queue.shift();
    }
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error,
    };

    this.addToQueue(entry);

    if (IS_DEV) {
      const formattedMessage = this.formatMessage(entry);

      switch (level) {
        case 'debug':
          console.debug(formattedMessage);
          break;
        case 'info':
          console.info(formattedMessage);
          break;
        case 'warn':
          console.warn(formattedMessage);
          break;
        case 'error':
          console.error(formattedMessage);
          break;
      }
    }
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log('debug', message, context);
  }

  info(message: string, context?: Record<string, any>): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log('error', message, context, error);
  }

  getLogs(): LogEntry[] {
    return [...this.queue];
  }

  clearLogs(): void {
    this.queue = [];
  }

  getErrorLogs(): LogEntry[] {
    return this.queue.filter((entry) => entry.level === 'error');
  }

  async sendLogsToServer(): Promise<void> {
    if (IS_DEV) {
      return;
    }

    const logs = this.getErrorLogs();

    if (logs.length === 0) {
      return;
    }

    try {
      // TODO: Implementar envio de logs para servidor de monitoramento
      // await fetch('/api/logs', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(logs),
      // });

      this.clearLogs();
    } catch (error) {
      // Silently fail
    }
  }
}

export const logger = new Logger();

export function logError(message: string, error: Error, context?: Record<string, any>): void {
  logger.error(message, error, context);
}

export function logWarning(message: string, context?: Record<string, any>): void {
  logger.warn(message, context);
}

export function logInfo(message: string, context?: Record<string, any>): void {
  logger.info(message, context);
}

export function logDebug(message: string, context?: Record<string, any>): void {
  logger.debug(message, context);
}
