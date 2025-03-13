import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Class, ClassDocument } from './schemas/class.schema';
import { CreateClassDto, UpdateClassDto } from './dto/class.dto';

@Injectable()
export class ClassesService {
  constructor(
    @InjectModel(Class.name) private classModel: Model<ClassDocument>,
  ) {}

  // ✅ Create Class
  async create(createClassDto: CreateClassDto): Promise<Class> {
    const newClass = new this.classModel(createClassDto);
    return newClass.save();
  }

  // ✅ Get All Classes
  async findAll(): Promise<Class[]> {
    return (
      await this.classModel.find().populate('teacher', 'name').exec()
    ).sort((a, b) =>
      String(a.name).localeCompare(String(b.name)),
    );
  }

  // ✅ Get Class by ID
  async findById(id: string): Promise<Class> {
    const classItem = await this.classModel
      .findById(id)
      .populate('teacher', 'name')
      .exec();
    if (!classItem) throw new NotFoundException('Class not found');
    return classItem;
  }

  // ✅ Update Class
  async update(id: string, updateClassDto: UpdateClassDto): Promise<Class> {
    const updatedClass = await this.classModel
      .findByIdAndUpdate(id, updateClassDto, { new: true })
      .exec();
    if (!updatedClass) throw new NotFoundException('Class not found');
    return updatedClass;
  }

  // ✅ Delete Class
  async delete(id: string): Promise<{ message: string }> {
    const deletedClass = await this.classModel.findByIdAndDelete(id).exec();
    if (!deletedClass) throw new NotFoundException('Class not found');
    return { message: 'Class deleted' };
  }
}
