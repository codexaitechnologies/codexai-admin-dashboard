export interface Legal {
  id: string;
  documentName: string;
  documentLink: string;
  createdAt: string;
  updatedAt: string;
}

export interface LegalsResponse {
  message: string;
  count: number;
  total: number;
  scannedCount: number;
  legals: Legal[];
  lastEvaluatedKey?: string;
}

export interface FetchLegalsParams {
  limit?: number;
  lastEvaluatedKey?: string;
}

export interface CreateLegalRequest {
  documentName: string;
  documentLink: string;
}

export interface CreateLegalResponse {
  message: string;
  legal: Legal;
}

export interface UpdateLegalRequest {
  documentName?: string;
  documentLink?: string;
}

export interface UpdateLegalResponse {
  message: string;
  legal: Legal;
}

export interface DeleteLegalResponse {
  message: string;
  id: string;
}
