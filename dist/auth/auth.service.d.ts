import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    signIn(username: string, pass: string, role: string): Promise<{
        access_token: string;
    }>;
    validateUser(payload: any): Promise<import("../users/schemas/user.schema").UserDocument>;
    logout(user: any): Promise<{
        message: string;
    }>;
}
