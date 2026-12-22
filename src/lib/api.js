import axios from 'axios';
import { getToken } from './session';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://cv-connect-api.vercel.app';

const TIMEOUT = 30_000;

const api = axios.create({ baseURL: `${API_BASE_URL}/api`, timeout: TIMEOUT });

let onSignedOut = () => {};
export const setSignedOutHandler = (handler) => {
  onSignedOut = handler;
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A refused token means the session is over; a wrong password does not.
    const sentToken = error.config?.headers?.Authorization;
    if (error.response?.status === 401 && sentToken && !error.config.url.startsWith('/auth/login')) onSignedOut();
    return Promise.reject(error);
  }
);

export default api;
