import { ClassesService } from './classes.service';
import { CreateClassDto, UpdateClassDto } from './dto/class.dto';
export declare class ClassesController {
    private readonly classesService;
    constructor(classesService: ClassesService);
    create(createClassDto: CreateClassDto): Promise<import("./schemas/class.schema").Class>;
    findAll(): Promise<import("./schemas/class.schema").Class[]>;
    findById(id: string): Promise<import("./schemas/class.schema").Class>;
    update(id: string, updateClassDto: UpdateClassDto): Promise<import("./schemas/class.schema").Class>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
