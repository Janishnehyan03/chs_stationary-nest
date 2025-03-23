import { Model } from 'mongoose';
import { Invoice } from 'src/invoices/schemas/invoice.schema';
import { User, UserDocument } from 'src/users/schemas/user.schema';
export declare class StudentsService {
    private userModel;
    private invoiceModel;
    constructor(userModel: Model<UserDocument>, invoiceModel: Model<Invoice>);
    createStudent(studentData: Partial<User>): Promise<User>;
    createBulkStudents(studentData: Partial<User>[]): Promise<User[]>;
    getStudents(search?: string): Promise<User[]>;
    getStudentById(id: string): Promise<User>;
    updateStudent(id: string, updateData: Partial<User>): Promise<User>;
    deleteStudent(id: string): Promise<{
        message: string;
    }>;
}
