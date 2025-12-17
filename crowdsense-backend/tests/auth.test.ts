import request from 'supertest';
import app from '../src/index';
// We need to access the otpService instance used by the app to get the OTP for verification
import { otpService } from '../src/routes/auth';

describe('Auth Routes', () => {
  const phoneNumber = '+1234567890';

  it('should send OTP and then verify it', async () => {
    // 1. Send OTP
    const sendRes = await request(app)
      .post('/api/auth/send-otp')
      .send({ phoneNumber });
    expect(sendRes.status).toBe(200);
    expect(sendRes.body.success).toBe(true);

    // 2. Retrieve the OTP from the mock service (backdoor for testing)
    // We need to access the private map 'otps' or we can inspect console logs?
    // Since 'otps' is private, let's look at how MockOtpService is implemented.
    // It's private private otps: Map<string, string>.
    // TypeScript private is soft, we can cast to any.
    const service = otpService as any;
    const otp = service.otps.get(phoneNumber);
    expect(otp).toBeDefined();

    // 3. Verify OTP
    const verifyRes = await request(app)
      .post('/api/auth/verify-otp')
      .send({ phoneNumber, otp });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.success).toBe(true);
    expect(verifyRes.body.token).toBeDefined();
    expect(verifyRes.body.user.phone_number).toBe(phoneNumber);
  });
});
