export type BrochureEnquiryStatus = "pending" | "brochure-sent" | "contacted" | string;

export interface BrochureEnquiry {
  enquiryId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  course: string;
  courseId: string;
  status: BrochureEnquiryStatus;
  notes?: string;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateBrochureEnquiryRequest {
  status?: BrochureEnquiryStatus;
  notes?: string;
  comment?: string;
}

export interface UpdateBrochureEnquiryResponse {
  message: string;
  enquiry: BrochureEnquiry;
}

export interface ListBrochureEnquiriesResponse {
  enquiries: BrochureEnquiry[];
  count: number;
  total: number;
  lastEvaluatedKey: string | null;
}

export interface FetchBrochureEnquiriesParams {
  limit?: number;
  lastKey?: string;
  status?: string;
  courseId?: string;
}
