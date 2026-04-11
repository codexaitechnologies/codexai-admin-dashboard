// EMI Enrollment types

export interface EmiInstallment {
  installmentNumber: number;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: 'scheduled' | 'pending_payment' | 'paid' | 'overdue';
  paymentLinkId?: string;
  paymentLinkUrl?: string;
  paymentLinkCreatedAt?: string;
  paymentId?: string;
  paidAt?: string;
}

export interface EmiEnrollment {
  enrollmentId: string;
  studentName: string;
  email: string;
  phoneNumber: string;
  courseId: string;
  courseName: string;
  userId?: string | null;
  totalAmount: number;
  installmentAmount: number;
  totalInstallments: number;
  paidInstallments: number;
  enrollmentStatus: 'active' | 'completed' | 'defaulted';
  schedule: EmiInstallment[];
  createdAt: string;
  updatedAt: string;
  // Annotated by GET handler
  pendingAmount?: number;
  nextInstallment?: {
    installmentNumber: number;
    amount: number;
    dueDate: string;
    status: string;
    paymentLinkUrl?: string | null;
  } | null;
}

export interface CreateEmiEnrollmentPayload {
  studentName: string;
  email: string;
  phoneNumber: string;
  courseId: string;
  userId?: string;
  dueDay?: number;
}

export interface CreateEmiEnrollmentResponse {
  message: string;
  data: {
    enrollmentId: string;
    paymentLinkUrl: string | null;
    installmentAmount: number;
    totalInstallments: number;
    courseName: string;
    enrollment: EmiEnrollment;
  };
}

export interface GenerateInstallmentLinkPayload {
  enrollmentId: string;
  installmentNumber: number;
}

export interface GenerateInstallmentLinkResponse {
  message: string;
  data: {
    enrollmentId: string;
    installmentNumber: number;
    paymentLinkUrl: string;
    paymentLinkId: string;
    amount: number;
    dueDate: string;
  };
}

export interface SyncEmiInstallmentsResponse {
  message: string;
  data: {
    enrollmentId: string;
    paidInstallments: number;
    totalInstallments: number;
    enrollmentStatus: string;
    newlyMarkedPaid: number[];
    enrollment: EmiEnrollment;
    syncLog: Array<{
      installmentNumber: number;
      skipped?: boolean;
      reason?: string;
      razorpayStatus?: string;
      amount?: number;
      error?: string;
    }>;
  };
}

export interface EmiEnrollmentsResponse {
  message: string;
  data: {
    enrollments: EmiEnrollment[];
    count: number;
  };
}
