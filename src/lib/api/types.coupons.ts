export interface Coupon {
  code: string;
  type: "flat" | "percentage";
  value: number;
  description: string;
  minAmount: number;
  maxDiscount: number | null;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  createdAt: string;
}

export interface CouponsResponse {
  message: string;
  count: number;
  coupons: Coupon[];
}

export interface CreateCouponRequest {
  couponCode: string;
  type: "flat" | "percentage";
  value: number;
  description: string;
  minAmount: number;
  maxDiscount?: number | null;
  maxUses: number;
  expiresAt: string;
}

export interface UpdateCouponRequest {
  value?: number;
  maxUses?: number;
  isActive?: boolean;
}
