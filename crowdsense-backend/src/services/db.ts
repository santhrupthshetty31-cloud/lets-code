import { DbService } from './interfaces';
import { v4 as uuidv4 } from 'uuid';

export class MockDbService implements DbService {
  private users: any[] = [];

  async findUserByPhone(phoneNumber: string): Promise<any | null> {
    return this.users.find(u => u.phone_number === phoneNumber) || null;
  }

  async createUser(phoneNumber: string): Promise<any> {
    const newUser = {
      id: uuidv4(),
      phone_number: phoneNumber,
      phone_verified: true,
      display_name: `User ${phoneNumber.slice(-4)}`,
      crowd_points: 0,
      created_at: new Date().toISOString()
    };
    this.users.push(newUser);
    return newUser;
  }

  async updateUser(id: string, updates: any): Promise<any> {
    const index = this.users.findIndex(u => u.id === id);
    if (index !== -1) {
      this.users[index] = { ...this.users[index], ...updates };
      return this.users[index];
    }
    return null;
  }
}
