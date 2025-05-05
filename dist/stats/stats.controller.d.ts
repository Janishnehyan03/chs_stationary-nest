import { StatsService } from './stats.service';
export declare class StatsController {
    private readonly dashboardService;
    constructor(dashboardService: StatsService);
    getStats(): Promise<{
        totalTeachers: number;
        totalStudents: number;
        totalClasses: number;
        totalProducts: number;
        outOfStockItems: number;
        totalPurchases: number;
    }>;
}
