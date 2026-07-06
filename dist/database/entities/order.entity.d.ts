import { User } from './user.entity';
import { Product } from './product.entity';
export declare class Order {
    id: string;
    orderNumber: string;
    userId: string | null;
    user: User | null;
    channel: string;
    status: string;
    subtotal: number;
    discountAmount: number;
    couponId: string | null;
    grandTotal: number;
    shippingAddress: Record<string, unknown> | null;
    customerName: string | null;
    customerPhone: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    items: OrderItem[];
}
export declare class OrderItem {
    id: string;
    orderId: string;
    order: Order;
    productId: string;
    product: Product;
    productName: string;
    productPrice: number;
    quantity: number;
    discountPercent: number;
    lineTotal: number;
}
export declare class Cart {
    id: string;
    userId: string;
    user: User;
    createdAt: Date;
    updatedAt: Date;
    items: CartItem[];
}
export declare class CartItem {
    id: string;
    cartId: string;
    cart: Cart;
    productId: string;
    product: Product;
    quantity: number;
    createdAt: Date;
    updatedAt: Date;
}
