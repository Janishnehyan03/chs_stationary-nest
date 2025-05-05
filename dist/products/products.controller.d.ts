import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    findAll(search?: string): Promise<import("./schemas/product.schema").Product[]>;
    findOne(id: string): Promise<import("./schemas/product.schema").Product>;
    create(createProductDto: CreateProductDto): Promise<import("./schemas/product.schema").Product>;
    createBulkProducts(productData: CreateProductDto[]): Promise<import("./schemas/product.schema").Product[]>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<import("./schemas/product.schema").Product>;
    delete(id: string): Promise<void>;
}
