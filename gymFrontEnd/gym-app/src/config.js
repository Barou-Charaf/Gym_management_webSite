// Both Vite and Nginx proxy this prefix to the Spring Boot server.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/backend').replace(/\/+$/, '');
