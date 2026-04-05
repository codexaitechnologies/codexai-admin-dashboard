import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type { BrochuresResponse, FetchBrochuresParams, Brochure } from "./types.brochures";

export async function getBrochures(
  params?: FetchBrochuresParams
): Promise<BrochuresResponse> {
  const queryParams = new URLSearchParams();
  if (params?.limit) queryParams.append("limit", params.limit.toString());
  if (params?.cursor) queryParams.append("cursor", params.cursor);

  const query = queryParams.toString();
  const url = `/brochures${query ? "?" + query : ""}`;

  logger.info("Fetching brochures...");

  const response = await apiClient.get<BrochuresResponse>(url);
  logger.info("Brochures fetched successfully", { count: response.count });

  return response;
}

export interface CreateBrochureRequest {
  courseId: string;
  brochureLink: string;
  description: string;
}

export async function createBrochure(
  data: CreateBrochureRequest
): Promise<{ brochure: Brochure }> {
  logger.info("Creating brochure...");

  const response = await apiClient.post<{ brochure: Brochure }>(
    "/brochures",
    data
  );

  logger.info("Brochure created successfully", { brochureId: response.brochure.brochureId });
  return response;
}

export interface UpdateBrochureRequest {
  brochureLink?: string;
  description?: string;
}

export async function updateBrochure(
  brochureId: string,
  data: UpdateBrochureRequest
): Promise<{ brochure: Brochure }> {
  logger.info("Updating brochure:", brochureId);

  const response = await apiClient.put<{ brochure: Brochure }>(
    `/brochures/${brochureId}`,
    data
  );

  logger.info("Brochure updated successfully", { brochureId: response.brochure.brochureId });
  return response;
}

export async function deleteBrochure(brochureId: string): Promise<{ message: string }> {
  logger.info("Deleting brochure:", brochureId);

  const response = await apiClient.delete<{ message: string }>(
    `/brochures/${brochureId}`
  );

  logger.info("Brochure deleted successfully", { brochureId });
  return response;
}
