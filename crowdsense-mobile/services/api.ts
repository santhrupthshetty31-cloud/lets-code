import axios from 'axios';

// In a real app, this would be in .env
// For Android Emulator, use 10.0.2.2. For iOS, localhost.
const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
