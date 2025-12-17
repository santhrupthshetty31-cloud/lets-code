export interface DbService {
  findUserByPhone(phoneNumber: string): Promise<any | null>;
  createUser(phoneNumber: string): Promise<any>;
  updateUser(id: string, updates: any): Promise<any>;
}

export interface OtpService {
  sendOtp(phoneNumber: string): Promise<string>;
  verifyOtp(phoneNumber: string, otp: string): Promise<boolean>;
}
