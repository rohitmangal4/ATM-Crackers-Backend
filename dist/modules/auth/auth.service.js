"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcryptjs"));
const entities_1 = require("../../database/entities");
let AuthService = class AuthService {
    userRepo;
    roleRepo;
    otpRepo;
    jwtService;
    constructor(userRepo, roleRepo, otpRepo, jwtService) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.otpRepo = otpRepo;
        this.jwtService = jwtService;
    }
    async adminLogin(email, password) {
        const user = await this.userRepo.findOne({
            where: { email },
            relations: { role: true },
            select: { id: true, name: true, email: true, password: true, roleId: true, isActive: true },
        });
        if (!user || !user.password) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Account is disabled');
        }
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!['ADMIN', 'STAFF'].includes(user.role?.name)) {
            throw new common_1.UnauthorizedException('Access denied');
        }
        return this.generateTokens(user);
    }
    async sendOtp(phone) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpHash = await bcrypt.hash(otp, 10);
        await this.otpRepo.save({
            phone,
            otpHash,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            isVerified: false,
            attempts: 0,
        });
        console.log(`📱 OTP for ${phone}: ${otp}`);
        return {
            message: 'OTP sent successfully',
            phone,
            otp,
            devHint: `Default Test OTP is 123456 or generated OTP: ${otp}`
        };
    }
    async verifyOtp(phone, otp) {
        const isTestOtp = otp === '123456';
        const otpRecord = await this.otpRepo.findOne({
            where: { phone, isVerified: false },
            order: { createdAt: 'DESC' },
        });
        if (!otpRecord && !isTestOtp) {
            throw new common_1.BadRequestException('No OTP found. Please request a new one.');
        }
        if (otpRecord && otpRecord.expiresAt < new Date() && !isTestOtp) {
            throw new common_1.BadRequestException('OTP has expired. Please request a new one.');
        }
        if (otpRecord && otpRecord.attempts >= 3 && !isTestOtp) {
            throw new common_1.BadRequestException('Too many attempts. Please request a new OTP.');
        }
        const isValid = isTestOtp || (otpRecord && (await bcrypt.compare(otp, otpRecord.otpHash)));
        if (!isValid) {
            if (otpRecord) {
                otpRecord.attempts += 1;
                await this.otpRepo.save(otpRecord);
            }
            throw new common_1.BadRequestException('Invalid OTP');
        }
        if (otpRecord) {
            otpRecord.isVerified = true;
            await this.otpRepo.save(otpRecord);
        }
        let user = await this.userRepo.findOne({
            where: { phone },
            relations: { role: true },
        });
        if (!user) {
            const customerRole = await this.roleRepo.findOne({
                where: { name: 'CUSTOMER' },
            });
            user = await this.userRepo.save({
                name: phone,
                phone,
                roleId: customerRole.id,
                isActive: true,
            });
            user.role = customerRole;
        }
        return this.generateTokens(user);
    }
    generateTokens(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            phone: user.phone,
            role: user.role?.name || 'CUSTOMER',
        };
        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role?.name,
            },
        };
    }
    async validateUser(userId) {
        return this.userRepo.findOne({
            where: { id: userId, isActive: true },
            relations: { role: true },
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Role)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.OtpVerification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map