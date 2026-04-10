import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type {
  DeleteSupportQueryResponse,
  FetchSupportQueriesParams,
  ListSupportQueriesResponse,
  UpdateSupportQueryRequest,
  UpdateSupportQueryResponse,
} from "./types.supportQueries";

export async function getSupportQueries(
  params?: FetchSupportQueriesParams
): Promise<ListSupportQueriesResponse> {
  const queryParams = new URLSearchParams();
  const limit = params?.limit ?? 10;
  queryParams.append("limit", String(limit));
  if (params?.lastEvaluatedKey) {
    queryParams.append("lastEvaluatedKey", params.lastEvaluatedKey);
  }
  if (params?.status) queryParams.append("status", params.status);
  if (params?.email) queryParams.append("email", params.email);

  const url = `/support/queries?${queryParams.toString()}`;
  logger.info("Fetching support queries...", { limit });

  const response = await apiClient.get<ListSupportQueriesResponse>(url);
  logger.info("Support queries fetched", { count: response.count });
  return response;
}

export async function updateSupportQuery(
  ticketId: string,
  data: UpdateSupportQueryRequest
): Promise<UpdateSupportQueryResponse> {
  logger.info("Updating support query...", { ticketId });

  const response = await apiClient.put<UpdateSupportQueryResponse>(
    `/support/queries/${encodeURIComponent(ticketId)}`,
    data
  );

  logger.info("Support query updated", { ticketId });
  return response;
}

export async function deleteSupportQuery(
  ticketId: string
): Promise<DeleteSupportQueryResponse> {
  logger.info("Deleting support query...", { ticketId });

  const response = await apiClient.delete<DeleteSupportQueryResponse>(
    `/support/queries/${encodeURIComponent(ticketId)}`
  );

  logger.info("Support query deleted", { ticketId });
  return response;
}

