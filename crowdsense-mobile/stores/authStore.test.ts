import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/auth';

// Mock authService
jest.mock('../services/auth', () => ({
  authService: {
    sendOtp: jest.fn(),
    verifyOtp: jest.fn(),
  },
}));

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    jest.clearAllMocks();
  });

  it('should send OTP successfully', async () => {
    (authService.sendOtp as jest.Mock).mockResolvedValue({ success: true, message: 'OTP sent' });

    await useAuthStore.getState().sendOtp('+1234567890');

    expect(useAuthStore.getState().isLoading).toBe(false);
    expect(useAuthStore.getState().error).toBeNull();
    expect(authService.sendOtp).toHaveBeenCalledWith('+1234567890');
  });

  it('should verify OTP and update state', async () => {
    const mockUser = { id: '1', phone_number: '+1234567890', display_name: 'Test', crowd_points: 0 };
    (authService.verifyOtp as jest.Mock).mockResolvedValue({
      success: true,
      token: 'fake-token',
      user: mockUser,
    });

    await useAuthStore.getState().verifyOtp('+1234567890', '123456');

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user).toEqual(mockUser);
    expect(useAuthStore.getState().token).toBe('fake-token');
    expect(useAuthStore.getState().isLoading).toBe(false);
  });
});
