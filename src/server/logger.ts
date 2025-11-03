/**
 * Structured Logger for Tana MCP Server
 * Logs to stderr to avoid interfering with MCP protocol on stdout
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

export interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private level: LogLevel;
  private startTime: number;

  constructor() {
    // Parse log level from environment variable
    const envLevel = process.env.TANA_MCP_LOG_LEVEL?.toUpperCase() || 'INFO';
    this.level = this.parseLogLevel(envLevel);
    this.startTime = Date.now();
  }

  private parseLogLevel(level: string): LogLevel {
    switch (level) {
      case 'DEBUG':
        return LogLevel.DEBUG;
      case 'INFO':
        return LogLevel.INFO;
      case 'WARN':
        return LogLevel.WARN;
      case 'ERROR':
        return LogLevel.ERROR;
      default:
        return LogLevel.INFO;
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.level;
  }

  private formatMessage(level: string, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const uptime = ((Date.now() - this.startTime) / 1000).toFixed(2);

    const logEntry: Record<string, unknown> = {
      timestamp,
      uptime: `${uptime}s`,
      level,
      message
    };

    if (context) {
      logEntry.context = context;
    }

    return JSON.stringify(logEntry);
  }

  private write(level: string, message: string, context?: LogContext): void {
    const formatted = this.formatMessage(level, message, context);
    // Write to stderr to avoid interfering with MCP protocol
    process.stderr.write(formatted + '\n');
  }

  debug(message: string, context?: LogContext): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      this.write('DEBUG', message, context);
    }
  }

  info(message: string, context?: LogContext): void {
    if (this.shouldLog(LogLevel.INFO)) {
      this.write('INFO', message, context);
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.shouldLog(LogLevel.WARN)) {
      this.write('WARN', message, context);
    }
  }

  error(message: string, error?: Error | unknown, context?: LogContext): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const errorContext = { ...context };

      if (error instanceof Error) {
        errorContext.error = {
          name: error.name,
          message: error.message,
          stack: this.sanitizeStackTrace(error.stack)
        };
      } else if (error) {
        errorContext.error = String(error);
      }

      this.write('ERROR', message, errorContext);
    }
  }

  /**
   * Sanitize stack traces to remove sensitive information
   */
  private sanitizeStackTrace(stack?: string): string[] {
    if (!stack) return [];

    return stack
      .split('\n')
      .slice(0, 10) // Limit to first 10 lines
      .map(line => {
        // Remove absolute paths, keep relative paths
        return line.replace(/\(.*?\/(src\/.*?)\)/, '($1)');
      });
  }

  /**
   * Time an operation and log the duration
   */
  timeOperation<T>(
    operation: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const startTime = Date.now();
    this.debug(`Starting operation: ${operation}`);

    return fn()
      .then(result => {
        const duration = Date.now() - startTime;
        this.debug(`Completed operation: ${operation}`, { durationMs: duration });
        return result;
      })
      .catch(error => {
        const duration = Date.now() - startTime;
        this.error(`Failed operation: ${operation}`, error, { durationMs: duration });
        throw error;
      });
  }
}

// Export singleton instance
export const logger = new Logger();
