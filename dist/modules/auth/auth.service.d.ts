import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { User, Role, OtpVerification } from '../../database/entities';
export declare class AuthService {
    private readonly userRepo;
    private readonly roleRepo;
    private readonly otpRepo;
    private readonly jwtService;
    constructor(userRepo: Repository<User>, roleRepo: Repository<Role>, otpRepo: Repository<OtpVerification>, jwtService: JwtService);
    adminLogin(email: string, password: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            role: string;
        };
    }>;
    sendOtp(phone: string): Promise<{
        message: string;
        phone: string;
        otp: string;
        devHint: string;
    }>;
    verifyOtp(phone: string, otp: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            role: string;
        };
    }>;
    private generateTokens;
    validateUser(userId: string): Promise<User | null>;
}
