import { User, UserRole } from '../types/domain';
import { http } from './http';

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  facilityId?: string | null;
  carrierCompanyId?: string | null;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>('/auth/register', payload);
  return data;
}

export async function fetchCurrentUser(): Promise<User> {
  const { data } = await http.get<User>('/auth/me');
  return data;
}
