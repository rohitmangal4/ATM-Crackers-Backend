export declare class Role {
    id: string;
    name: string;
    permissions: Record<string, boolean> | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    users: User[];
}
export declare class User {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    password: string | null;
    roleId: string;
    role: Role;
    isActive: boolean;
    avatarUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
    addresses: UserAddress[];
}
export declare class UserAddress {
    id: string;
    userId: string;
    user: User;
    label: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    pincode: string;
    phone: string;
    isDefault: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class OtpVerification {
    id: string;
    phone: string;
    otpHash: string;
    expiresAt: Date;
    isVerified: boolean;
    attempts: number;
    createdAt: Date;
}
