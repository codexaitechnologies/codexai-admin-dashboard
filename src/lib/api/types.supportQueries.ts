export type SupportTicketStatus =
  | "open"
  | "in-progress"
  | "resolved"
  | "closed"
  | string;

export type SupportTicketPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent"
  | string;

export interface SupportTicket {
  ticketId: string;
  name: string;
  email: string;
  phoneNumber: string;
  category: string;
  description: string;
  documents: string[];
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  comments?: string[];
  createdAt: string;
  updatedAt: string;
  responses: unknown[];
  viewedAt: string | null;
}

export interface ListSupportQueriesResponse {
  message: string;
  count: number;
  total: number;
  scannedCount: number;
  tickets: SupportTicket[];
  lastEvaluatedKey?: string;
}

export interface FetchSupportQueriesParams {
  limit?: number;
  lastEvaluatedKey?: string;
  status?: string;
  email?: string;
}

export interface UpdateSupportQueryRequest {
  status?: SupportTicketStatus;
  priority?: SupportTicketPriority;
  comment?: string;
  responses?: unknown[];
  viewedAt?: string | null;
}

export interface UpdateSupportQueryResponse {
  message: string;
  ticket: SupportTicket;
}

export interface DeleteSupportQueryResponse {
  message: string;
  ticketId: string;
}

