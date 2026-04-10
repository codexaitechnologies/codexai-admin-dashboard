// Generic API client with logging
import { logger } from "../utils/logger";
import type { AuthError } from "./types";

const API_BASE_URL = "https://r5exi0cxad.execute-api.ap-south-1.amazonaws.com";

interface RequestConfig {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  headers?: Record<string, string>;
  body?: unknown;
  timeout?: number;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<T> {
    const {
      method = "GET",
      headers = {},
      body,
      timeout = 10000,
    } = config;

    const url = `${this.baseUrl}${endpoint}`;
    const startTime = performance.now();

    logger.debug(`API Request: ${method} ${url}`, body);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const duration = performance.now() - startTime;

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          message: response.statusText,
        }));
        logger.error(
          `API Error: ${method} ${url} (${response.status}) - ${duration.toFixed(2)}ms`,
          errorData
        );
        const errBody = errorData as { message?: string; error?: string };
        throw {
          message: errBody.message || errBody.error || response.statusText,
          code: response.status.toString(),
        } as AuthError;
      }

      const data = (await response.json()) as T;
      logger.info(
        `API Success: ${method} ${url} (${response.status}) - ${duration.toFixed(
          2
        )}ms`
      );
      logger.debug("API Response:", data);

      return data;
    } catch (error) {
      const duration = performance.now() - startTime;

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          logger.error(
            `API Timeout: ${method} ${url} - ${duration.toFixed(2)}ms`
          );
          throw {
            message: "Request timeout. Please try again.",
            code: "TIMEOUT",
          } as AuthError;
        }

        logger.error(
          `API Error: ${method} ${url} - ${duration.toFixed(2)}ms`,
          error.message
        );
        throw {
          message: error.message || "An error occurred",
          code: "NETWORK_ERROR",
        } as AuthError;
      }

      throw error;
    }
  }

  async get<T>(endpoint: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, { method: "GET", headers });
  }

  async post<T>(
    endpoint: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.request<T>(endpoint, { method: "POST", body, headers });
  }

  async put<T>(
    endpoint: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.request<T>(endpoint, { method: "PUT", body, headers });
  }

  async delete<T>(endpoint: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE", headers });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
