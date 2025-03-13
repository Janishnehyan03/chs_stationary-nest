import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signIn(
    username: string,
    pass: string,
  ): Promise<{ access_token: string }> {
    // ✅ Fetch user from DB
    const user = await this.usersService.findOne(username);

    // 🔴 Ensure user exists before checking password
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // ✅ Securely compare password using argon2
    const isPasswordValid = await argon2.verify(user.password, pass);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // ✅ Generate JWT token
    const payload = { userId: user._id, username: user.name }; // Use _id for uniqueness
    const access_token = await this.jwtService.signAsync(payload, {
      expiresIn: '90d',
    });
    return { access_token };
  }
  async validateUser(payload: any) {
    console.log('payload', payload);
    return await this.usersService.findOne(payload.name);
  }
  async logout(user: any) {
    // Clear the JWT token (implementation depends on how you manage tokens)
    // For example, you might blacklist the token or remove it from a store
    // Here, we'll just return a message for simplicity
    return { message: 'Logout successful' };
  }
}
