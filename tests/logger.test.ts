import { Logger, LogLevel } from "../src/logger";

describe("Logger", () => {
  let logger: Logger;

  beforeEach(() => {
    logger = new Logger({
      enabled: true,
      level: "debug",
      enabledLevels: ["error", "warn", "info", "debug"],
      console: false, // Disable console in tests
    });
  });

  afterEach(() => {
    // Clean up
  });

  describe("Level Management", () => {
    it("should have default enabled levels", () => {
      const enabled = logger.getEnabledLevels();
      expect(enabled).toContain("error");
      expect(enabled).toContain("warn");
      expect(enabled).toContain("info");
      expect(enabled).toContain("debug");
    });

    it("should check if a level is enabled", () => {
      expect(logger.isLevelEnabled("error")).toBe(true);
      expect(logger.isLevelEnabled("silly")).toBe(false);
    });

    it("should enable new levels", () => {
      logger.enableLevels("verbose", "silly");
      expect(logger.isLevelEnabled("verbose")).toBe(true);
      expect(logger.isLevelEnabled("silly")).toBe(true);
    });

    it("should disable levels", () => {
      logger.disableLevels("debug");
      expect(logger.isLevelEnabled("debug")).toBe(false);
      expect(logger.isLevelEnabled("info")).toBe(true);
    });

    it("should toggle levels", () => {
      logger.toggleLevels(["verbose"], true);
      expect(logger.isLevelEnabled("verbose")).toBe(true);
      
      logger.toggleLevels(["verbose"], false);
      expect(logger.isLevelEnabled("verbose")).toBe(false);
    });
  });

  describe("Configuration", () => {
    it("should update configuration", () => {
      logger.updateConfig({
        level: "error",
        enabledLevels: ["error"],
      });
      
      expect(logger.isLevelEnabled("error")).toBe(true);
      expect(logger.isLevelEnabled("info")).toBe(false);
    });

    it("should handle disabled logger", () => {
      const disabledLogger = new Logger({ enabled: false });
      // Should not throw when logging
      expect(() => {
        disabledLogger.info("test message");
      }).not.toThrow();
    });
  });

  describe("Logging Methods", () => {
    it("should log error messages", () => {
      expect(() => {
        logger.error("Test error message", { code: 500 });
      }).not.toThrow();
    });

    it("should log warning messages", () => {
      expect(() => {
        logger.warn("Test warning message");
      }).not.toThrow();
    });

    it("should log info messages", () => {
      expect(() => {
        logger.info("Test info message", { userId: "123" });
      }).not.toThrow();
    });

    it("should log debug messages", () => {
      expect(() => {
        logger.debug("Test debug message");
      }).not.toThrow();
    });

    it("should log verbose messages", () => {
      logger.enableLevels("verbose");
      expect(() => {
        logger.verbose("Test verbose message");
      }).not.toThrow();
    });

    it("should log silly messages", () => {
      logger.enableLevels("silly");
      expect(() => {
        logger.silly("Test silly message");
      }).not.toThrow();
    });
  });

  describe("CloudWatch Configuration", () => {
    it("should create logger with CloudWatch config", () => {
      const cwLogger = new Logger({
        enabled: true,
        level: "info",
        cloudwatch: {
          enabled: true,
          logGroupName: "test-group",
          logStreamName: "test-stream",
          region: "us-east-1",
          fromEnvFile: true,
        },
      });
      
      expect(cwLogger).toBeDefined();
      expect(cwLogger.isLevelEnabled("info")).toBe(true);
    });

    it("should handle missing AWS credentials gracefully", () => {
      // Should not throw when AWS credentials are missing
      const cwLogger = new Logger({
        enabled: true,
        cloudwatch: {
          enabled: true,
          logGroupName: "test-group",
          logStreamName: "test-stream",
          fromEnvFile: true,
        },
      });
      
      expect(cwLogger).toBeDefined();
    });
  });
});
