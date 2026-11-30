export type UserRole = 'employee' | 'agent' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: Array<{ field: string; message: string }>;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponseData {
  user: User;
  accessToken: string;
}

export interface SignupResponseData {
  user: User;
}

export interface RefreshResponseData {
  user: User;
  accessToken: string;
}

export interface ProfileResponseData {
  user: User;
}
