import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type {
  CreateLegalRequest,
  CreateLegalResponse,
  DeleteLegalResponse,
  FetchLegalsParams,
  LegalsResponse,
  UpdateLegalRequest,
  UpdateLegalResponse,
} from "./types.legals";

export async function getLegals(params?: FetchLegalsParams): Promise<LegalsResponse> {
  const queryParams = new URLSearchParams();
  const limit = params?.limit ?? 20;
  queryParams.append("limit", String(limit));
  if (params?.lastEvaluatedKey) {
    queryParams.append("lastEvaluatedKey", params.lastEvaluatedKey);
  }

  const url = `/admin/legals?${queryParams.toString()}`;
  logger.info("Fetching legal documents...", { limit });

  const response = await apiClient.get<LegalsResponse>(url);
  logger.info("Legal documents fetched", { count: response.count });

  return response;
}

export async function createLegal(data: CreateLegalRequest): Promise<CreateLegalResponse> {
  logger.info("Creating legal document...", { documentName: data.documentName });

  const response = await apiClient.post<CreateLegalResponse>("/admin/legals", {
    documentName: data.documentName.trim(),
    documentLink: data.documentLink.trim(),
  });

  logger.info("Legal document created", { id: response.legal.id });
  return response;
}

export async function updateLegal(
  legalId: string,
  data: UpdateLegalRequest
): Promise<UpdateLegalResponse> {
  logger.info("Updating legal document...", { legalId });

  const body: Record<string, string> = {};
  if (data.documentName !== undefined) body.documentName = data.documentName.trim();
  if (data.documentLink !== undefined) body.documentLink = data.documentLink.trim();

  const response = await apiClient.put<UpdateLegalResponse>(
    `/admin/legals/${encodeURIComponent(legalId)}`,
    body
  );

  logger.info("Legal document updated", { legalId });
  return response;
}

export async function deleteLegal(legalId: string): Promise<DeleteLegalResponse> {
  logger.info("Deleting legal document...", { legalId });

  const response = await apiClient.delete<DeleteLegalResponse>(
    `/admin/legals/${encodeURIComponent(legalId)}`
  );

  logger.info("Legal document deleted", { legalId });
  return response;
}
