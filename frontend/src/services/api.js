import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || (
      error.code === 'ERR_NETWORK'
        ? `Can't reach the API at ${api.defaults.baseURL}. Start the backend and make sure PostgreSQL is configured.`
        : error.message || 'Something went wrong'
    );
    return Promise.reject(new Error(message));
  }
);
