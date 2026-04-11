import { apiClient } from "./client";
import type {
  CreateEmiEnrollmentPayload,
  CreateEmiEnrollmentResponse,
  GenerateInstallmentLinkPayload,
  GenerateInstallmentLinkResponse,
  EmiEnrollmentsResponse,
  SyncEmiInstallmentsResponse,
} from "./types.emi";

export const createEmiEnrollment = async (
  payload: CreateEmiEnrollmentPayload
): Promise<CreateEmiEnrollmentResponse> => {
  return apiClient.post<CreateEmiEnrollmentResponse>(
    "/payments/emi/enroll",
    payload
  );
};

export const generateInstallmentLink = async (
  payload: GenerateInstallmentLinkPayload
): Promise<GenerateInstallmentLinkResponse> => {
  return apiClient.post<GenerateInstallmentLinkResponse>(
    "/payments/emi/generate-link",
    payload
  );
};

export const getEmiEnrollments = async (params?: {
  email?: string;
  status?: string;
}): Promise<EmiEnrollmentsResponse> => {
  const qs = new URLSearchParams();
  if (params?.email) qs.set("email", params.email);
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString();
  return apiClient.get<EmiEnrollmentsResponse>(
    `/payments/emi/enrollments${query ? `?${query}` : ""}`
  );
};

export const syncEmiInstallments = async (
  enrollmentId: string
): Promise<SyncEmiInstallmentsResponse> => {
  return apiClient.post<SyncEmiInstallmentsResponse>("/payments/emi/sync", {
    enrollmentId,
  });
};
