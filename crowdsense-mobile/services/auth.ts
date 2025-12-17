import api from './api';

export interface User {
  id: string;
  phone_number: string;
  display_name: string;
  crowd_points: number;
}

export const authService = {
  sendOtp: async (phoneNumber: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/send-otp', { phoneNumber });
    return response.data;
  },

  verifyOtp: async (phoneNumber: string, otp: string): Promise<{ success: boolean; token: string; user: User }> => {
    const response = await api.post('/auth/verify-otp', { phoneNumber, otp });
    return response.data;
  },
};
