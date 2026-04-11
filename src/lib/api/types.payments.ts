export interface PaymentMetadata {
  phoneNumber: string;
  originalAmount: number;
  finalAmount: number;
  fullName: string;
  discount: number;
  courseId: string;
  userId: string;
  couponCode: string | null;
  email: string;
}

export interface Payment {
  phoneNumber: string;
  metadata: PaymentMetadata;
  paymentId: string;
  currency: string;
  verifiedAt: string;
  orderId: string;
  status: string;
  createdAt: string;
  fullName: string;
  email: string;
  method: string;
  userId: string;
  courseId: string;
  amount: number;
  paidAmount?: number;
  paidInstallments?: number;
  totalInstallments?: number;
  pendingAmount?: number;
  courseName?: string;
  description: string | null;
  invoiceId: string | null;
}

export interface PaymentsData {
  payments: Payment[];
  count: number;
  scannedCount: number;
}

export interface PaymentsResponse {
  message: string;
  data: PaymentsData;
}
