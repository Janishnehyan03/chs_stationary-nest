import { Model } from 'mongoose';
import { User, UserDocument } from 'src/users/schemas/user.schema';
import { CreateTeacherDto, UpdateTeacherDto } from './dto/teacher.dto';
import { Invoice } from 'src/invoices/schemas/invoice.schema';
export declare class TeachersService {
    private userModel;
    private invoiceModel;
    constructor(userModel: Model<UserDocument>, invoiceModel: Model<Invoice>);
    create(createTeacherDto: CreateTeacherDto): Promise<User>;
    createBulkTeachers(teacherData: Partial<User>[]): Promise<User[]>;
    findAll(search?: string): Promise<User[]>;
    findById(id: string): Promise<User>;
    update(id: string, updateTeacherDto: UpdateTeacherDto): Promise<User>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
