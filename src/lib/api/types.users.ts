export interface User {
  phoneNumber?: string;
  course?: string;
  userId: string;
  updatedAt: string;
  courseId?: string;
  createdAt: string;
  fullName?: string;
  email: string;
  emailVerified?: boolean;
}

export interface UsersResponse {
  message: string;
  count: number;
  total: number;
  scannedCount: number;
  users: User[];
  lastEvaluatedKey?: string;
  hasMore: boolean;
}

export interface FetchUsersParams {
  limit?: number;
  cursor?: string;
}
