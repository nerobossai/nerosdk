# Enhanced Logging for Nerosdk

## Overview

This enhancement adds configurable logging with support for:
- Toggle to enable/disable certain log levels
- Cloud provider integration (CloudWatch, Datadog)
- Configuration via environment variables

## Configuration

### Environment Variables

```bash
# Log levels to enable (comma-separated)
LOG_ENABLED_LEVELS=error,warn,info,debug

# Cloud provider (console, cloudwatch, datadog)
LOG_CLOUD_PROVIDER=cloudwatch

# AWS CloudWatch configuration
LOG_CLOUDWATCH_GROUP=/ecs/nerosdk
LOG_CLOUDWATCH_STREAM=nerosdk-service
AWS_REGION=us-east-1

# Datadog configuration
LOG_DATADOG_API_KEY=your-api-key
LOG_DATADOG_HOSTNAME=nerosdk-service

# Service name
LOG_SERVICE_NAME=nerosdk
```

## Usage

### Basic Usage (Backward Compatible)

```typescript
import { logger } from './logger';

logger.error('Error message');
logger.warn('Warning message');
logger.info('Info message');
logger.debug('Debug message');
```

### Custom Logger

```typescript
import { createLogger } from './logger';

const logger = createLogger({
  enabledLevels: ['error', 'warn', 'info'],
  cloudProvider: 'cloudwatch',
  cloudConfig: {
    logGroupName: '/ecs/nerosdk',
    logStreamName: 'nerosdk-service',
    awsRegion: 'us-east-1',
  },
  service: 'nerosdk',
});

logger.info('Custom logger initialized');
```

### From Environment Variables

```typescript
import { createLoggerFromEnv } from './logger';

const logger = createLoggerFromEnv();
logger.info('Logger configured from environment');
```

## Log Levels

| Level | Description |
|-------|-------------|
| error | Error messages |
| warn | Warning messages |
| info | Informational messages |
| time | Timing information |
| http | HTTP request/response logs |
| verbose | Verbose output |
| debug | Debug information |
| silly | Silly level logging |

## Cloud Provider Setup

### AWS CloudWatch

1. Install dependency:
   ```bash
   npm install winston-cloudwatch
   ```

2. Configure environment:
   ```bash
   LOG_CLOUD_PROVIDER=cloudwatch
   LOG_CLOUDWATCH_GROUP=/ecs/nerosdk
   LOG_CLOUDWATCH_STREAM=nerosdk-service
   AWS_REGION=us-east-1
   ```

### Datadog

1. Install dependency:
   ```bash
   npm install winston-datadog
   ```

2. Configure environment:
   ```bash
   LOG_CLOUD_PROVIDER=datadog
   LOG_DATADOG_API_KEY=your-api-key
   LOG_DATADOG_HOSTNAME=nerosdk-service
   ```

## Requirements

- Node.js 16+
- Winston 3.x
- Optional: winston-cloudwatch (for CloudWatch)
- Optional: winston-datadog (for Datadog)
