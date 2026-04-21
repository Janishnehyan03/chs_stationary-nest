import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Invoice } from '../invoices/schemas/invoice.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Invoice.name) private invoiceModel: Model<Invoice>,
  ) {}

  // Create a single student
  async createStudent(studentData: Partial<User>): Promise<User> {
    if (!studentData.rollNumber || !`${studentData.rollNumber}`.trim()) {
      throw new BadRequestException('rollNumber is required');
    }

    const newStudent = new this.userModel({
      ...studentData,
      rollNumber: `${studentData.rollNumber}`.trim(),
      role: 'student', // Ensure the role is set to 'student'
    });
    return newStudent.save();
  }

  // Bulk create students
  async createBulkStudents(studentData: Partial<User>[]): Promise<User[]> {
    const studentsWithoutRollNumber = studentData.filter(
      (student) => !student.rollNumber || !`${student.rollNumber}`.trim(),
    );

    if (studentsWithoutRollNumber.length > 0) {
      throw new BadRequestException(
        'rollNumber is required for every student in bulk import',
      );
    }

    const studentsWithRole = studentData.map((student) => ({
      ...student,
      rollNumber: `${student.rollNumber}`.trim(),
      role: 'student', // Ensure the role is set to 'student'
    }));
    return this.userModel.insertMany(studentsWithRole) as unknown as User[];
  }

  // Get all students with populated class
  async getStudents(search?: string): Promise<User[]> {
    const query: any = { role: 'student' }; // Filter by role 'student'

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } }, // Case-insensitive search for name
        { admissionNumber: { $regex: search, $options: 'i' } }, // Search by admission number
      ];
    }

    // Find students
    const students = await this.userModel
      .find(query)
      .populate('class', 'name section')
      .lean();

    // Find invoices and calculate due amounts
    const studentIds = students.map((student) => student._id);
    const invoices = await this.invoiceModel
      .find({
        user: { $in: studentIds },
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

    // Append due amounts and invoices to student objects
    return students.map((student) => {
      const studentInvoices = invoices.filter(
        (invoice) =>
          invoice.user &&
          typeof invoice.user === 'object' &&
          '_id' in invoice.user &&
          (invoice.user as any)._id.toString() === student._id.toString(),
      );

      // Calculate due amount for the student
      const dueAmount = studentInvoices.reduce(
        (total, invoice) =>
          total + (invoice.totalAmount - (invoice.amountPaid || 0)),
        0,
      );

      return {
        ...student,
        dueAmount, // Correct due amount calculation
        invoices: studentInvoices,
      };
    });
  }

  // Get student by ID
  async getStudentById(id: string): Promise<User> {
    const student = await this.userModel
      .findOne({ _id: id, role: 'student' }) // Filter by role 'student'
      .populate('class', 'name section')
      .exec();

    if (!student) {
      throw new NotFoundException('Student not found');
    }
    return student;
  }

  // Update student
  async updateStudent(id: string, updateData: Partial<User>): Promise<User> {
    if (
      Object.prototype.hasOwnProperty.call(updateData, 'rollNumber') &&
      (!updateData.rollNumber || !`${updateData.rollNumber}`.trim())
    ) {
      throw new BadRequestException('rollNumber cannot be empty');
    }

    if (updateData.rollNumber) {
      updateData.rollNumber = `${updateData.rollNumber}`.trim();
    }

    const updatedStudent = await this.userModel
      .findOneAndUpdate(
        { _id: id, role: 'student' }, // Filter by role 'student'
        updateData,
        { new: true, runValidators: true },
      )
      .exec();

    if (!updatedStudent) {
      throw new NotFoundException('Student not found');
    }
    return updatedStudent;
  }

  // Delete student
  async deleteStudent(id: string): Promise<{ message: string }> {
    const deletedStudent = await this.userModel
      .findOneAndDelete({ _id: id, role: 'student' }) // Filter by role 'student'
      .exec();

    if (!deletedStudent) {
      throw new NotFoundException('Student not found');
    }
    return { message: 'Student deleted successfully' };
  }
}
