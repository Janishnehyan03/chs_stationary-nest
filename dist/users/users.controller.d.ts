import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { UsersService } from './users.service';
import { Role } from 'src/roles/roles.enum';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    createUser(createUserDto: CreateUserDto): Promise<{
        message: string;
    }>;
    getUsers(search: string, role: Role): Promise<Omit<import("./schemas/user.schema").User, "password">[]>;
    getUserById(id: string): Promise<Omit<import("./schemas/user.schema").User, "password">>;
    updateUser(id: string, updateUserDto: UpdateUserDto): Promise<{
        message: string;
    }>;
    deleteUser(id: string): Promise<{
        message: string;
    }>;
}
