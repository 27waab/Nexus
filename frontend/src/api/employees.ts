import api from './client';
import type { EmployeeListResponse, EmployeeResponse, MessageResponse } from '../types';

export interface EmployeePayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  job_title: string;
  salary: number | string;
}

export async function listEmployees(page = 1): Promise<EmployeeListResponse> {
  const { data } = await api.get<EmployeeListResponse>('/employees', { params: { page } });
  return data;
}

export async function getEmployee(id: number | string): Promise<EmployeeResponse> {
  const { data } = await api.get<EmployeeResponse>(`/employees/${id}`);
  return data;
}

export async function createEmployee(payload: EmployeePayload): Promise<EmployeeResponse> {
  const { data } = await api.post<EmployeeResponse>('/employees', payload);
  return data;
}

export async function updateEmployee(id: number | string, payload: Partial<EmployeePayload>): Promise<EmployeeResponse> {
  const { data } = await api.put<EmployeeResponse>(`/employees/${id}`, payload);
  return data;
}

export async function deleteEmployee(id: number | string): Promise<MessageResponse> {
  const { data } = await api.delete<MessageResponse>(`/employees/${id}`);
  return data;
}
