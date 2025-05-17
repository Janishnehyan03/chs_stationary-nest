import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateTeacherDto, UpdateTeacherDto } from './dto/teacher.dto';
import { Invoice } from '../invoices/schemas/invoice.schema';

@Injectable()
export class TeachersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Invoice.name) private invoiceModel: Model<Invoice>,
  ) {}

  // ✅ Create Teacher
  async create(createTeacherDto: CreateTeacherDto): Promise<User> {
    const newTeacher = new this.userModel({
      ...createTeacherDto,
      role: 'teacher', // Ensure the role is set to 'teacher'
    });
    return newTeacher.save();
  }
  async createBulkTeachers(teacherData: Partial<User>[]): Promise<User[]> {
    const teachers = teacherData.map((teacher) => ({
      ...teacher,
      role: 'teacher', // Ensure the role is set to 'student'
    }));
    return this.userModel.insertMany(teachers) as unknown as User[];
  }

  // ✅ Get All Teachers
  async findAll(search?: string): Promise<User[]> {
    const query: any = { role: 'teacher' }; // Filter by role 'teacher'

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } }, // Case-insensitive search for name
      ];
    }

    // Find teachers
    const teachers = await this.userModel
      .find(query)
      .populate('class', 'name section')
      .lean();

    // Find invoices and calculate due amounts
    const teacherIds = teachers.map((teacher) => teacher._id);
    const invoices = await this.invoiceModel
      .find({
        user: { $in: teacherIds },
        status: { $in: ['unpaid', 'partially_paid'] },
      })
      .populate({
        path: 'user',
        populate: {
          path: 'class',
        },
      })
      .populate('items.product')
      .lean(); // lean() for better performance

    // Append due amounts and invoices to teacher objects
    return teachers.map((teacher) => {
      const teacherInvoices = invoices.filter(
        (invoice) =>
          invoice.user &&
          typeof invoice.user === 'object' &&
          '_id' in invoice.user &&
          (invoice.user as any)._id.toString() === teacher._id.toString(),
      );

      // Calculate due amount for the teacher
      const dueAmount = teacherInvoices.reduce(
        (total, invoice) =>
          total + (invoice.totalAmount - (invoice.amountPaid || 0)),
        0,
      );

      return {
        ...teacher,
        dueAmount, // Correct due amount calculation
        invoices: teacherInvoices,
      };
    });
  }

  // ✅ Get Teacher by ID
  async findById(id: string): Promise<User> {
    const teacher = await this.userModel
      .findOne({ _id: id, role: 'teacher' }) // Filter by role 'teacher'
      .exec();
    if (!teacher) throw new NotFoundException('Teacher not found');
    return teacher;
  }

  // ✅ Update Teacher
  async update(id: string, updateTeacherDto: UpdateTeacherDto): Promise<User> {
    console.log('updateTeacherDto', updateTeacherDto);
    const updatedTeacher = await this.userModel
      .findOneAndUpdate(
        { _id: id, role: 'teacher' }, // Filter by role 'teacher'
        updateTeacherDto,
        { new: true, runValidators: true },
      )
      .exec();
    if (!updatedTeacher) throw new NotFoundException('Teacher not found');
    return updatedTeacher;
  }

  // ✅ Delete Teacher
  async delete(id: string): Promise<{ message: string }> {
    const deletedTeacher = await this.userModel
      .findOneAndDelete({ _id: id, role: 'teacher' }) // Filter by role 'teacher'
      .exec();
    if (!deletedTeacher) throw new NotFoundException('Teacher not found');
    return { message: 'Teacher deleted' };
  }
}
