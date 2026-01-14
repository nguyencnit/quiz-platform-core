import axios from 'axios';

// Nếu chạy trong Docker/Nginx, dùng relative path '/api' để đi qua proxy
// Nếu chạy local dev (Vite), dùng biến môi trường hoặc fallback localhost
const baseURL = import.meta.env.PROD 
  ? '/api' 
  : (import.meta.env.VITE_API_URL || 'http://localhost:3000');

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;