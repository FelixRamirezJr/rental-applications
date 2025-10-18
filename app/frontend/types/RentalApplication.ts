export type ApplicationType = 'roommate' | 'house';

export interface RentalApplication {
  id?: number;
  name: string;
  email: string;
  move_in_date: string;
  application_type: ApplicationType;
  number_of_tenants: number;
  phone_number: string;
  lease_duration: string;
  created_at?: string;
  updated_at?: string;
}

export interface RentalApplicationFormData {
  name: string;
  email: string;
  move_in_date: string | null;
  application_type: ApplicationType;
  number_of_tenants: number;
  phone_number: string;
  lease_duration: string;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  data?: RentalApplication;
  errors?: string[];
}

