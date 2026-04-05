import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type { UsersResponse, FetchUsersParams } from "./types.users";

export async function getUsers(params?: FetchUsersParams): Promise<UsersResponse> {
  const queryParams = new URLSearchParams();
  if (params?.limit) queryParams.append("limit", params.limit.toString());
  if (params?.cursor) queryParams.append("cursor", params.cursor);

  const query = queryParams.toString();
  const url = `/users${query ? "?" + query : ""}`;

  logger.info("Fetching users...");

  const response = await apiClient.get<UsersResponse>(url);
  logger.info("Users fetched successfully", { count: response.count, total: response.total });

  return response;
}

export async function deleteUser(userId: string): Promise<{ message: string }> {
  const url = `/users/${userId}`;

  logger.info("Deleting user...", { userId });

  const response = await apiClient.delete<{ message: string }>(url);
  logger.info("User deleted successfully", { userId });

  return response;
}
