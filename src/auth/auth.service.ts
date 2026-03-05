import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) { }

  async signIn(
    username: string,
    pass: string,
    role: string,
  ): Promise<{ access_token: string }> {
    const user = await this.usersService.findForLogin(username, role);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(pass, user.password);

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
    return await this.usersService.findOne(payload.name);
  }
  async logout(user: any) {
    // Clear the JWT token (implementation depends on how you manage tokens)
    // For example, you might blacklist the token or remove it from a store
    // Here, we'll just return a message for simplicity
    return { message: 'Logout successful' };
  }
}
