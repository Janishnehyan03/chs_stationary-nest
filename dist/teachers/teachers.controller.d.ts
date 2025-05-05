import { User } from '../users/schemas/user.schema';
import { CreateTeacherDto } from './dto/teacher.dto';
import { TeachersService } from './teachers.service';
export declare class TeachersController {
    private readonly teachersService;
    constructor(teachersService: TeachersService);
    create(createTeacherDto: CreateTeacherDto): Promise<User>;
    createBulkStudents(teacherData: User[]): Promise<User[]>;
    findAll(search: string): Promise<User[]>;
    findById(id: string): Promise<User>;
    update(id: string, updateTeacherDto: any): Promise<User>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
