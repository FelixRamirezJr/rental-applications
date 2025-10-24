import { RentalApplication } from './RentalApplication';

export interface PaginationData {
  page: number;
  items: number;
  count: number;
  pages: number;
  from: number;
  to: number;
  prev: number | null;
  next: number | null;
}

export interface ApplicationsListResponse {
  applications: Array<RentalApplication & { created_at: string }>;
  pagination: PaginationData;
}

