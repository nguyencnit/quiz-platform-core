import {
    Injectable,
    UnauthorizedException,
    BadRequestException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto'; // Will create
import { ResetPasswordDto } from './dto/reset-password.dto'; // Will create

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private mailerService: MailerService,
        private configService: ConfigService,
    ) {}

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOneByEmail(email);

        if (user && user.password) {
            const isMatch = await bcrypt.compare(pass, user.password);
            if (isMatch) {
                const { password, ...result } = user;
                return result;
            }
        }

        return null;
    }

    async login(user: any) {
        const payload = { email: user.email, sub: user.id };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }

    async register(registerDto: RegisterDto) {
        const hashedPassword = await bcrypt.hash(registerDto.password, 10);
        const user = await this.usersService.create({
            ...registerDto,
            password: hashedPassword,
        });
        const { password, ...result } = user;
        return result;
    }

    async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
        const user = await this.usersService.findOneByEmail(
            forgotPasswordDto.email,
        );
        if (!user) {
            // Don't reveal if user exists
            return {
                message: 'If this email exists, a reset link has been sent.',
            };
        }

        // Generate token (using JWT for simplicity, expires in 15m)
        const token = this.jwtService.sign(
            { sub: user.id },
            { expiresIn: '15m' },
        );

        // Save token to user (in real app, hash this token too)
        await this.usersService.updateResetToken(user.id, token);

        const frontendUrl =
            this.configService.get<string>('FRONTEND_URL') ||
            'http://localhost:5173';
        const resetLink = `${frontendUrl}/reset-password?token=${token}`;

        await this.mailerService.sendMail({
            to: user.email,
            subject: 'Password Reset Request',
            html: `
            <p>You requested a password reset.</p>
            <p>Click the link below to reset your password (valid for 15 minutes):</p>
            <a href="${resetLink}">${resetLink}</a>
          `,
        });

        return { message: 'If this email exists, a reset link has been sent.' };
    }

    async resetPassword(resetPasswordDto: ResetPasswordDto) {
        try {
            const payload = this.jwtService.verify(resetPasswordDto.token);
            const userId = payload.sub;

            const user = await this.usersService.findOne(userId);
            if (!user || user.resetPasswordToken !== resetPasswordDto.token) {
                throw new BadRequestException('Invalid or expired token');
            }

            const hashedPassword = await bcrypt.hash(
                resetPasswordDto.newPassword,
                10,
            );
            await this.usersService.updatePassword(userId, hashedPassword);

            // Clear token
            await this.usersService.updateResetToken(userId, null);

            return { message: 'Password reset successfully' };
        } catch (error) {
            throw new BadRequestException('Invalid or expired token');
        }
    }
}
