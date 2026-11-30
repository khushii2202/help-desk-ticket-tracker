import {
  LoginPayload,
  LoginResponseData,
  ProfileResponseData,
  RefreshResponseData,
  SignupPayload,
  SignupResponseData,
} from '../types/auth.types';
import { makeRequest } from './makeRequest';

export const authApi = {
  signup: (payload: SignupPayload) =>
    makeRequest<SignupResponseData>({
      url: '/auth/signup',
      method: 'POST',
      data: payload,
    }),

  login: (payload: LoginPayload) =>
    makeRequest<LoginResponseData>({
      url: '/auth/login',
      method: 'POST',
      data: payload,
    }),

  refresh: () =>
    makeRequest<RefreshResponseData>({
      url: '/auth/refresh',
      method: 'POST',
    }),

  logout: () =>
    makeRequest({
      url: '/auth/logout',
      method: 'POST',
    }),

  getProfile: () =>
    makeRequest<ProfileResponseData>({
      url: '/auth/me',
      method: 'GET',
    }),
};
