import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    adminLogin(body: {
        email: string;
        password: string;
    }): Promise<{
        accessToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            role: string;
        };
    }>;
    sendOtp(body: {
        phone: string;
    }): Promise<{
        message: string;
        phone: string;
        otp: string;
        devHint: string;
    }>;
    verifyOtp(body: {
        phone: string;
        otp: string;
    }): Promise<{
        accessToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            role: string;
        };
    }>;
}
