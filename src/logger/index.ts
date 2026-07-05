import winston, { format } from "winston";
import TransportStream from "winston-transport";
import { LoggerConfig } from "./LoggerConfig";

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

const sortedLevels = Object.entries(logLevels.levels)
  .sort(([, a], [, b]) => a - b)
  .map(([name]) => name);

function buildTransports(config?: LoggerConfig): TransportStream[] {
  const transports: TransportStream[] = [];

  const consoleTransport = new winston.transports.Console();
  transports.push(consoleTransport);

  if (config?.cloudwatch) {
    const WinstonCloudwatch = require("winston-cloudwatch");
    const cloudwatchTransport = new WinstonCloudwatch({
      logGroupName: config.cloudwatch.logGroupName,
      logStreamName: config.cloudwatch.logStreamName,
      awsRegion: config.cloudwatch.awsRegion,
      awsAccessKeyId: config.cloudwatch.awsAccessKeyId,
      awsSecretAccessKey: config.cloudwatch.awsSecretAccessKey,
      jsonMessage: true,
    });
    transports.push(cloudwatchTransport);
  }

  return transports;
}

function resolveLevel(config?: LoggerConfig): string {
  if (config?.enabledLevels?.length) {
    const highest = sortedLevels.find((l) => config.enabledLevels!.includes(l));
    return highest || "verbose";
  }
  return process.env.NODE_ENV === "development" ? "debug" : "verbose";
}

export let logger: winston.Logger;

export function configureLogger(config?: LoggerConfig): winston.Logger {
  const level = resolveLevel(config);
  logger = winston.createLogger({
    format: format.combine(format.timestamp(), format.json()),
    level,
    levels: logLevels.levels,
    defaultMeta: { service: "nerosdk" },
    transports: buildTransports(config),
  });
  return logger;
}

configureLogger();
