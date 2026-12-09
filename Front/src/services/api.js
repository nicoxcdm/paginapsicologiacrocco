import axios from 'axios';

const DEFAULT_API_URL = import.meta.env.PROD
  ? 'https://paginapsicologiacrocco.onrender.com/api'
  : 'http://localhost:4000/api';

const API_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL;

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crocco_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('crocco_token');
    }
    return Promise.reject(err);
  }
);

export default api;
