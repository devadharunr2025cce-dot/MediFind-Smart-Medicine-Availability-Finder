
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api',

    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
    }
});

// Attach JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('medifind_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Error message handler
export function getErrorMessage(
    error,
    fallback = 'Something went wrong. Please try again.'
) {
    const errors = error.response?.data?.errors;

    return errors?.[0] ||
        error.response?.data?.message ||
        fallback;
}

export default api;
