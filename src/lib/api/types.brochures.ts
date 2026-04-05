export interface Brochure {
  brochureId: string;
  brochureLink: string;
  updatedAt: string;
  courseId: string;
  createdAt: string;
  description: string;
  courseName: string;
}

export interface BrochuresResponse {
  brochures: Brochure[];
  count: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface FetchBrochuresParams {
  limit?: number;
  cursor?: string;
}
