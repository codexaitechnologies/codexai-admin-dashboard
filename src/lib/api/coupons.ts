import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type { CouponsResponse, CreateCouponRequest, UpdateCouponRequest, Coupon } from "./types.coupons";

export async function getCoupons(): Promise<CouponsResponse> {
  logger.info("Fetching coupons...");

  const response = await apiClient.get<CouponsResponse>("/coupons");
  logger.info("Coupons fetched successfully", { count: response.count });

  return response;
}

export async function createCoupon(
  data: CreateCouponRequest
): Promise<{ coupon: Coupon }> {
  logger.info("Creating coupon...");

  const response = await apiClient.post<{ coupon: Coupon }>(
    "/coupons/create",
    data
  );

  logger.info("Coupon created successfully", { couponCode: response.coupon.code });
  return response;
}

export async function updateCoupon(
  couponCode: string,
  data: UpdateCouponRequest
): Promise<{ coupon: Coupon }> {
  logger.info("Updating coupon:", couponCode);

  const response = await apiClient.put<{ coupon: Coupon }>(
    `/coupons/update/${couponCode}`,
    data
  );

  logger.info("Coupon updated successfully", { couponCode });
  return response;
}

export async function deleteCoupon(couponCode: string): Promise<{ message: string }> {
  logger.info("Deleting coupon:", couponCode);

  const response = await apiClient.delete<{ message: string }>(
    `/coupons/delete/${couponCode}`
  );

  logger.info("Coupon deleted successfully", { couponCode });
  return response;
}
