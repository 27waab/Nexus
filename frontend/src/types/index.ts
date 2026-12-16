export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  job_title: string;
  salary: number | string;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface PaginatedEmployees {
  current_page: number;
  data: Employee[];
  per_page: number;
  total: number;
  last_page: number;
  from?: number | null;
  to?: number | null;
  next_page_url?: string | null;
  prev_page_url?: string | null;
}

export interface LoginResponse {
  message: string;
  user: User;
  token: string;
}

export interface MeResponse {
  user: User;
}

export interface EmployeeListResponse {
  data: PaginatedEmployees;
}

export interface EmployeeResponse {
  data: Employee;
  message?: string;
}

export interface MessageResponse {
  message: string;
}

export interface ApiErrorData {
  message?: string;
  errors?: Record<string, string[]>;
}
