export declare class Offer {
    id: string;
    title: string;
    description: string | null;
    discountPercent: number;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    applicableType: string;
    applicableId: string | null;
    imageUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare class Coupon {
    id: string;
    code: string;
    discountType: string;
    discountValue: number;
    minOrderValue: number;
    maxDiscount: number | null;
    usageLimit: number | null;
    usedCount: number;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class Banner {
    id: string;
    title: string;
    imageUrl: string;
    linkUrl: string | null;
    sortOrder: number;
    isActive: boolean;
    placement: string;
    createdAt: Date;
    updatedAt: Date;
}
