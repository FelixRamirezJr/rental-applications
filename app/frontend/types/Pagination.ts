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
  applications: Array<{
    id: number;
    name: string;
    email: string;
    move_in_date: string;
    application_type: 'roommate' | 'house';
    number_of_tenants: number;
    phone_number: string;
    lease_duration: string;
    created_at: string;
  }>;
  pagination: PaginationData;
}

