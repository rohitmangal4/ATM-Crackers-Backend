import { BillingService } from './billing.service';
export declare class BillingController {
    private readonly billingService;
    constructor(billingService: BillingService);
    completeSale(req: any, body: any): Promise<import("../../database/entities").Order | null>;
    getRecentSales(limit?: number): Promise<import("../../database/entities").Order[]>;
    getSaleById(id: string): Promise<import("../../database/entities").Order>;
}
