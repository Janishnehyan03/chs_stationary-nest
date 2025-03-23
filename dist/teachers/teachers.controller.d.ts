import { TeachersService } from './teachers.service';
import { CreateTeacherDto, UpdateTeacherDto } from './dto/teacher.dto';
import { User } from 'src/users/schemas/user.schema';
export declare class TeachersController {
    private readonly teachersService;
    constructor(teachersService: TeachersService);
    create(createTeacherDto: CreateTeacherDto): Promise<User>;
    createBulkStudents(teacherData: User[]): Promise<User[]>;
    findAll(search: string): Promise<User[]>;
    findById(id: string): Promise<User>;
    update(id: string, updateTeacherDto: UpdateTeacherDto): Promise<User>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
