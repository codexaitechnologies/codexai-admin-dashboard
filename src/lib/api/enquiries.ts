import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type {
  FetchBrochureEnquiriesParams,
  ListBrochureEnquiriesResponse,
  UpdateBrochureEnquiryRequest,
  UpdateBrochureEnquiryResponse,
} from "./types.enquiries";

export async function getBrochureEnquiries(
  params?: FetchBrochureEnquiriesParams
): Promise<ListBrochureEnquiriesResponse> {
  const queryParams = new URLSearchParams();
  const limit = params?.limit ?? 20;
  queryParams.append("limit", String(limit));
  if (params?.lastKey) queryParams.append("lastKey", params.lastKey);
  if (params?.status) queryParams.append("status", params.status);
  if (params?.courseId) queryParams.append("courseId", params.courseId);

  const url = `/enquiries/brochure?${queryParams.toString()}`;

  logger.info("Fetching brochure enquiries...", { limit });

  const response = await apiClient.get<ListBrochureEnquiriesResponse>(url);
  logger.info("Brochure enquiries fetched successfully", {
    count: response.count,
    total: response.total,
  });

  return response;
}

export async function updateBrochureEnquiry(
  enquiryId: string,
  payload: UpdateBrochureEnquiryRequest
): Promise<UpdateBrochureEnquiryResponse> {
  logger.info("Updating brochure enquiry...", { enquiryId, ...payload });
  const response = await apiClient.put<UpdateBrochureEnquiryResponse>(
    `/enquiries/brochure/${enquiryId}`,
    payload
  );
  logger.info("Brochure enquiry updated successfully", { enquiryId });
  return response;
}
