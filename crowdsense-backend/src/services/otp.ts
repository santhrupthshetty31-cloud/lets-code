import { OtpService } from './interfaces';

export class MockOtpService implements OtpService {
  private otps: Map<string, string> = new Map();

  async sendOtp(phoneNumber: string): Promise<string> {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    this.otps.set(phoneNumber, otp);
    console.log(`[MockOtpService] OTP for ${phoneNumber}: ${otp}`);
    return otp;
  }

  async verifyOtp(phoneNumber: string, otp: string): Promise<boolean> {
    const storedOtp = this.otps.get(phoneNumber);
    if (storedOtp === otp) {
      this.otps.delete(phoneNumber);
      return true;
    }
    return false;
  }
}
