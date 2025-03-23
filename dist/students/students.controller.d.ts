import { StudentsService } from './students.service';
import { User } from 'src/users/schemas/user.schema';
export declare class StudentsController {
    private readonly studentsService;
    constructor(studentsService: StudentsService);
    createStudent(studentData: Partial<User>): Promise<User>;
    createBulkStudents(studentsData: User[]): Promise<User[]>;
    getStudents(search?: string): Promise<User[]>;
    getStudentById(id: string): Promise<User>;
    updateStudent(id: string, updateData: Partial<User>): Promise<User>;
    deleteStudent(id: string): Promise<{
        message: string;
    }>;
}
