import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type { PaymentsResponse } from "./types.payments";

export async function getPayments(): Promise<PaymentsResponse> {
  const url = "/payments";

  logger.info("Fetching payments...");

  const response = await apiClient.get<PaymentsResponse>(url);
  logger.info("Payments fetched successfully", { count: response.data.count });

  return response;
}

export async function getPaymentsByUserId(userId: string): Promise<PaymentsResponse> {
  const url = `/payments/user/${userId}`;

  logger.info("Fetching payments for user...", { userId });

  const response = await apiClient.get<PaymentsResponse>(url);
  logger.info("User payments fetched successfully", { userId, count: response.data.count });

  return response;
}
