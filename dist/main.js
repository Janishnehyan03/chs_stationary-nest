"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const morgan = require("morgan");
const cors = require("cors");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use(morgan('dev'));
    app.use(cors({
        origin: [
            'http://localhost:5173',
            'https://chs-stationery-client.vercel.app',
            'https://chsstationery.shop'
        ],
        credentials: true,
    }));
    const PORT = process.env.PORT || 5000;
    await app.listen(PORT);
    common_1.Logger.log(`Server running on port ${PORT}`, 'Bootstrap');
}
bootstrap();
//# sourceMappingURL=main.js.map