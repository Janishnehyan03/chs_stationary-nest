import { Model } from 'mongoose';
import { Class, ClassDocument } from './schemas/class.schema';
import { CreateClassDto, UpdateClassDto } from './dto/class.dto';
export declare class ClassesService {
    private classModel;
    constructor(classModel: Model<ClassDocument>);
    create(createClassDto: CreateClassDto): Promise<Class>;
    findAll(): Promise<Class[]>;
    findById(id: string): Promise<Class>;
    update(id: string, updateClassDto: UpdateClassDto): Promise<Class>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
