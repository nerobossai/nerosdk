import winston, { format, Logger as WinstonLogger, transports } from "winston";
import WinstonCloudWatch from "winston-cloudwatch";

export type LogLevel = "error" | "warn" | "info" | "debug" | "verbose" | "silly";

export interface CloudWatchConfig {
  enabled: boolean;
  logGroupName: string;
  logStreamName: string;
  region?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  fromEnvFile?: boolean;
}

export interface LoggerConfig {
  enabled?: boolean;
  level?: LogLevel;
  enabledLevels?: LogLevel[];
  console?: boolean;
  cloudwatch?: CloudWatchConfig;
}

const logLevels = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3,
    verbose: 4,
    silly: 5,
  },
  colors: {
    error: "red",
    warn: "yellow",
    info: "green",
    debug: "blue",
    verbose: "cyan",
    silly: "magenta",
  },
};

class Logger {
  private logger: WinstonLogger;
  private config: LoggerConfig;
  private enabledLevels: Set<LogLevel>;

  constructor(config: LoggerConfig = {}) {
    this.config = {
      enabled: true,
      level: "info",
      enabledLevels: ["error", "warn", "info"],
      console: true,
      ...config,
    };

    this.enabledLevels = new Set(this.config.enabledLevels);

    const transportList: winston.transport[] = [];

    // Console transport
    if (this.config.console !== false) {
      transportList.push(
        new transports.Console({
          format: format.combine(
            format.colorize(),
            format.timestamp(),
            format.printf(({ level, message, timestamp, ...metadata }) => {
              let msg = `${timestamp} [${level}]: ${message}`;
              if (Object.keys(metadata).length > 0) {
                msg += ` ${JSON.stringify(metadata)}`;
              }
              return msg;
            })
          ),
        })
      );
    }

    // CloudWatch transport
    if (this.config.cloudwatch?.enabled) {
      const cwConfig = this.config.cloudwatch;
      
      // Get AWS credentials from env if fromEnvFile is true
      const awsAccessKeyId = cwConfig.fromEnvFile 
        ? process.env.AWS_ACCESS_KEY_ID 
        : cwConfig.accessKeyId;
      const awsSecretAccessKey = cwConfig.fromEnvFile 
        ? process.env.AWS_SECRET_ACCESS_KEY 
        : cwConfig.secretAccessKey;

      if (awsAccessKeyId && awsSecretAccessKey) {
        transportList.push(
          new WinstonCloudWatch({
            logGroupName: cwConfig.logGroupName,
            logStreamName: cwConfig.logStreamName,
            awsRegion: cwConfig.region || "us-east-1",
            awsAccessKeyId,
            awsSecretKey: awsSecretAccessKey,
            messageFormatter: ({ level, message, ...meta }) => {
              return JSON.stringify({
                level,
                message,
                timestamp: new Date().toISOString(),
                ...meta,
              });
            },
          })
        );
      } else {
        console.warn("CloudWatch enabled but AWS credentials not found");
      }
    }

    this.logger = winston.createLogger({
      levels: logLevels.levels,
      level: this.config.level,
      defaultMeta: { service: "nerosdk" },
      transports: transportList,
      silent: !this.config.enabled,
    });
  }

  /**
   * Check if a log level is enabled
   */
  isLevelEnabled(level: LogLevel): boolean {
    return this.enabledLevels.has(level);
  }

  /**
   * Enable specific log levels
   */
  enableLevels(...levels: LogLevel[]): void {
    levels.forEach((level) => this.enabledLevels.add(level));
  }

  /**
   * Disable specific log levels
   */
  disableLevels(...levels: LogLevel[]): void {
    levels.forEach((level) => this.enabledLevels.delete(level));
  }

  /**
   * Toggle log levels on/off
   */
  toggleLevels(levels: LogLevel[], enabled: boolean): void {
    if (enabled) {
      this.enableLevels(...levels);
    } else {
      this.disableLevels(...levels);
    }
  }

  /**
   * Get currently enabled levels
   */
  getEnabledLevels(): LogLevel[] {
    return Array.from(this.enabledLevels);
  }

  /**
   * Update logger configuration
   */
  updateConfig(newConfig: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    if (newConfig.enabledLevels) {
      this.enabledLevels = new Set(newConfig.enabledLevels);
    }
    
    if (newConfig.level) {
      this.logger.level = newConfig.level;
    }
    
    this.logger.silent = !this.config.enabled;
  }

  private log(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
    if (this.enabledLevels.has(level)) {
      this.logger.log(level, message, meta);
    }
  }

  error(message: string, meta?: Record<string, unknown>): void {
    this.log("error", message, meta);
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    this.log("warn", message, meta);
  }

  info(message: string, meta?: Record<string, unknown>): void {
    this.log("info", message, meta);
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    this.log("debug", message, meta);
  }

  verbose(message: string, meta?: Record<string, unknown>): void {
    this.log("verbose", message, meta);
  }

  silly(message: string, meta?: Record<string, unknown>): void {
    this.log("silly", message, meta);
  }
}

// Create default logger instance
export const logger = new Logger();

// Export Logger class for creating custom instances
export { Logger };
