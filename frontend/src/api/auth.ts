import api from './client';
import type { LoginResponse, MeResponse, MessageResponse } from '../types';

export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/login', { email, password });
  return data;
}

export async function logout(): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/logout');
  return data;
}

export async function getMe(): Promise<MeResponse> {
  const { data } = await api.get<MeResponse>('/me');
  return data;
}
