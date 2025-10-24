export type ApplicationType = 'roommate' | 'house';

export interface Address {
  id: number;
  street_address: string;
  unit_number?: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  created_at?: string;
  updated_at?: string;
}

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
  address?: Address;
  address_id?: number;
}

export interface RentalApplicationFormData {
  name: string;
  email: string;
  move_in_date: string | null;
  application_type: ApplicationType;
  number_of_tenants: number;
  phone_number: string;
  lease_duration: string;
  address_id?: number;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  data?: RentalApplication;
  errors?: string[];
}

export interface AddressFormData {
  street_address: string;
  unit_number: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
}

export interface AddressApiResponse {
  success: boolean;
  message?: string;
  data?: Address;
  errors?: string[];
}

