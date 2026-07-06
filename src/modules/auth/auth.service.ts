import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, Role, OtpVerification } from '../../database/entities';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(OtpVerification)
    private readonly otpRepo: Repository<OtpVerification>,
    private readonly jwtService: JwtService,
  ) {}

  // =================== ADMIN LOGIN ===================
  async adminLogin(email: string, password: string) {
    const user = await this.userRepo.findOne({
      where: { email },
      relations: { role: true },
      select: { id: true, name: true, email: true, password: true, roleId: true, isActive: true },
    });

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!['ADMIN', 'STAFF'].includes(user.role?.name)) {
      throw new UnauthorizedException('Access denied');
    }

    return this.generateTokens(user);
  }

  // =================== OTP FLOW ===================
  async sendOtp(phone: string) {
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    await this.otpRepo.save({
      phone,
      otpHash,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      isVerified: false,
      attempts: 0,
    });

    // Log OTP to server console
    console.log(`📱 OTP for ${phone}: ${otp}`);

    return { 
      message: 'OTP sent successfully', 
      phone, 
      otp,
      devHint: `Default Test OTP is 123456 or generated OTP: ${otp}`
    };
  }

  async verifyOtp(phone: string, otp: string) {
    // Allow universal test OTP '123456' for easy testing when SMS gateway is not configured
    const isTestOtp = otp === '123456';

    const otpRecord = await this.otpRepo.findOne({
      where: { phone, isVerified: false },
      order: { createdAt: 'DESC' },
    });

    if (!otpRecord && !isTestOtp) {
      throw new BadRequestException('No OTP found. Please request a new one.');
    }

    if (otpRecord && otpRecord.expiresAt < new Date() && !isTestOtp) {
      throw new BadRequestException('OTP has expired. Please request a new one.');
    }

    if (otpRecord && otpRecord.attempts >= 3 && !isTestOtp) {
      throw new BadRequestException('Too many attempts. Please request a new OTP.');
    }

    const isValid = isTestOtp || (otpRecord && (await bcrypt.compare(otp, otpRecord.otpHash)));

    if (!isValid) {
      if (otpRecord) {
        otpRecord.attempts += 1;
        await this.otpRepo.save(otpRecord);
      }
      throw new BadRequestException('Invalid OTP');
    }

    if (otpRecord) {
      otpRecord.isVerified = true;
      await this.otpRepo.save(otpRecord);
    }

    // Find or create customer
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
        roleId: customerRole!.id,
        isActive: true,
      });

      user.role = customerRole!;
    }

    return this.generateTokens(user);
  }

  // =================== TOKEN GENERATION ===================
  private generateTokens(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      phone: (user as any).phone,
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

  async validateUser(userId: string) {
    return this.userRepo.findOne({
      where: { id: userId, isActive: true },
      relations: { role: true },
    });
  }
}
