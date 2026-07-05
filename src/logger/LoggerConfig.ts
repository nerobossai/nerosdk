export interface LoggerConfig {
  enabledLevels?: string[];
  cloudwatch?: {
    logGroupName: string;
    logStreamName: string;
    awsRegion: string;
    awsAccessKeyId?: string;
    awsSecretAccessKey?: string;
  };
}
