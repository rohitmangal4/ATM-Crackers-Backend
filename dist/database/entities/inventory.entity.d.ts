import { Product } from './product.entity';
import { User } from './user.entity';
export declare class InventoryTransaction {
    id: string;
    productId: string;
    product: Product;
    type: string;
    quantity: number;
    referenceType: string | null;
    referenceId: string | null;
    notes: string | null;
    createdBy: string | null;
    creator: User | null;
    createdAt: Date;
}
