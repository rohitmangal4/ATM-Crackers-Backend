export declare class Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    isActive: boolean;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
    products: Product[];
}
export declare class Product {
    id: string;
    name: string;
    slug: string;
    sku: string;
    description: string | null;
    price: number;
    stockQuantity: number;
    lowStockThreshold: number;
    categoryId: string;
    category: Category;
    isActive: boolean;
    isFeatured: boolean;
    weight: number | null;
    unit: string | null;
    createdAt: Date;
    updatedAt: Date;
    images: ProductImage[];
}
export declare class ProductImage {
    id: string;
    productId: string;
    product: Product;
    url: string;
    altText: string | null;
    sortOrder: number;
    isPrimary: boolean;
    createdAt: Date;
}
