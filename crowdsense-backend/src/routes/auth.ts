import express from 'express';
import { MockOtpService } from '../services/otp';
import { MockDbService } from '../services/db';

const router = express.Router();

// Export services for testing if needed, or better yet, inject them.
// For now, we use a singleton pattern or module-level instance for simplicity in this MVP.
export const otpService = new MockOtpService();
export const dbService = new MockDbService();

// Temporary in-memory token store for MVP
const tokens = new Map<string, string>();

router.post('/send-otp', async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    if (!phoneNumber) {
      return res.status(400).json({ success: false, message: 'Phone number required' });
    }
    await otpService.sendOtp(phoneNumber);
    res.json({ success: true, message: 'OTP sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;
    if (!phoneNumber || !otp) {
      return res.status(400).json({ success: false, message: 'Phone number and OTP required' });
    }

    const isValid = await otpService.verifyOtp(phoneNumber, otp);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    let user = await dbService.findUserByPhone(phoneNumber);
    if (!user) {
      user = await dbService.createUser(phoneNumber);
    }

    // Mock JWT token
    const token = `mock-jwt-token-${user.id}`;
    tokens.set(token, user.id);

    res.json({ success: true, token, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
