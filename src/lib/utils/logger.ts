// Logger utility with different log levels
type LogLevel = "info" | "warn" | "error" | "debug";

const isDevelopment = (import.meta as any).env?.DEV ?? true;

const getTimestamp = (): string => {
  const now = new Date();
  return now.toISOString();
};

const getLogColor = (level: LogLevel): string => {
  const colors: Record<LogLevel, string> = {
    info: "color: #0066cc",
    warn: "color: #ff9900",
    error: "color: #cc0000",
    debug: "color: #666666",
  };
  return colors[level];
};

const log = (level: LogLevel, message: string, data?: unknown): void => {
  const timestamp = getTimestamp();
  const logPrefix = `[${timestamp}] [${level.toUpperCase()}]`;

  if (!isDevelopment && level === "debug") return;

  const logMessage = `${logPrefix} ${message}`;

  switch (level) {
    case "info":
      console.log(`%c${logMessage}`, getLogColor(level), data);
      break;
    case "warn":
      console.warn(`%c${logMessage}`, getLogColor(level), data);
      break;
    case "error":
      console.error(`%c${logMessage}`, getLogColor(level), data);
      break;
    case "debug":
      console.debug(`%c${logMessage}`, getLogColor(level), data);
      break;
  }
};

export const logger = {
  info: (message: string, data?: unknown) => log("info", message, data),
  warn: (message: string, data?: unknown) => log("warn", message, data),
  error: (message: string, data?: unknown) => log("error", message, data),
  debug: (message: string, data?: unknown) => log("debug", message, data),
};
