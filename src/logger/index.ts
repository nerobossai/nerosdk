import winston, { format } from "winston";
import { Env } from "..";

const logLevels = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    time: 3,
    http: 4,
    verbose: 5,
    debug: 6,
    silly: 7,
  },
};

export interface LoggerConfig {
  enabledLevels?: string[];
  cloudProvider?: "console" | "cloudwatch" | "datadog" | "custom";
  cloudConfig?: Record<string, any>;
  service?: string;
}

export function createLogger(config: LoggerConfig = {}) {
  const {
    enabledLevels = ["error", "warn", "info"],
    cloudProvider = "console",
    cloudConfig = {},
    service = "nerosdk",
  } = config;

  // Filter transports based on cloud provider
  const transports: winston.transport[] = [];

  // Console transport (always enabled)
  transports.push(
    new winston.transports.Console({
      level: process.env.NODE_ENV === "development" ? "debug" : "verbose",
    })
  );

  // Cloud provider transports
  if (cloudProvider === "cloudwatch" && cloudConfig.logGroupName) {
    // AWS CloudWatch transport
    try {
      const CloudWatchTransport = require("winston-cloudwatch");
      transports.push(
        new CloudWatchTransport({
          logGroupName: cloudConfig.logGroupName,
          logStreamName: cloudConfig.logStreamName || service,
          awsRegion: cloudConfig.awsRegion || "us-east-1",
          level: "info",
        })
      );
    } catch (e) {
      console.warn("winston-cloudwatch not installed, skipping CloudWatch transport");
    }
  }

  if (cloudProvider === "datadog" && cloudConfig.apiKey) {
    // Datadog transport
    try {
      const DatadogTransport = require("winston-datadog");
      transports.push(
        new DatadogTransport({
          apiKey: cloudConfig.apiKey,
          hostname: cloudConfig.hostname || service,
          service: service,
          level: "info",
        })
      );
    } catch (e) {
      console.warn("winston-datadog not installed, skipping Datadog transport");
    }
  }

  // Create logger with filtered levels
  const logger = winston.createLogger({
    format: format.combine(
      format.timestamp(),
      format.errors({ stack: true }),
      format.json()
    ),
    level: process.env.NODE_ENV === "development" ? "debug" : "verbose",
    levels: logLevels.levels,
    defaultMeta: { service },
    transports,
  });

  // Add level filtering
  const originalLog = logger.log.bind(logger);
  logger.log = function (level: string, ...args: any[]) {
    if (enabledLevels.includes(level) || enabledLevels.includes("all")) {
      return originalLog(level, ...args);
    }
    return logger;
  };

  return logger;
}

// Default logger (backward compatible)
export const logger = createLogger({
  enabledLevels: ["error", "warn", "info", "debug"],
});

// Helper to create logger from environment variables
export function createLoggerFromEnv(): winston.Logger {
  const config: LoggerConfig = {
    enabledLevels: process.env.LOG_ENABLED_LEVELS?.split(",") || ["error", "warn", "info"],
    cloudProvider: (process.env.LOG_CLOUD_PROVIDER as any) || "console",
    cloudConfig: {
      logGroupName: process.env.LOG_CLOUDWATCH_GROUP,
      logStreamName: process.env.LOG_CLOUDWATCH_STREAM,
      awsRegion: process.env.AWS_REGION,
      apiKey: process.env.LOG_DATADOG_API_KEY,
      hostname: process.env.LOG_DATADOG_HOSTNAME,
    },
    service: process.env.LOG_SERVICE_NAME || "nerosdk",
  };

  return createLogger(config);
}
