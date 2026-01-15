import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findOne(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findAll(search?: string, role?: UserRole, isActive?: boolean): Promise<User[]> {
      const whereCondition: any = {};

      if (search) {
          whereCondition.email = Like(`%${search}%`);
          // Note: OR condition for fullName requires more complex query builder or array syntax in TypeORM find
          // For simplicity, let's search by email OR fullName using array syntax if possible, 
          // but TypeORM find with relations/other conditions is tricky with OR.
          // Let's stick to simple AND conditions or use QueryBuilder for robust search.
      }

      if (role) {
          whereCondition.role = role;
      }

      if (isActive !== undefined) {
          whereCondition.isActive = isActive;
      }

      // Using QueryBuilder for flexible OR search
      const query = this.usersRepository.createQueryBuilder('user');

      if (search) {
          query.andWhere('(user.email LIKE :search OR user.fullName LIKE :search)', { search: `%${search}%` });
      }

      if (role) {
          query.andWhere('user.role = :role', { role });
      }

      if (isActive !== undefined) {
          query.andWhere('user.isActive = :isActive', { isActive });
      }

      query.orderBy('user.createdAt', 'DESC');

      return query.getMany();
  }

  async updateStatus(id: number, isActive: boolean): Promise<User> {
      const user = await this.findOne(id);
      if (!user) throw new NotFoundException('User not found');
      user.isActive = isActive;
      return this.usersRepository.save(user);
  }

  async remove(id: number): Promise<void> {
      const user = await this.findOne(id);
      if (!user) throw new NotFoundException('User not found');
      await this.usersRepository.remove(user);
  }

  async updateProfile(id: number, updateProfileDto: UpdateProfileDto): Promise<User> {
      const user = await this.findOne(id);
      if (!user) throw new NotFoundException('User not found');
      
      if (updateProfileDto.fullName) {
          user.fullName = updateProfileDto.fullName;
      }
      
      return this.usersRepository.save(user);
  }

  async changePassword(id: number, changePasswordDto: ChangePasswordDto): Promise<void> {
      const user = await this.usersRepository.findOne({ 
          where: { id },
          select: ['id', 'password'] 
      });
      
      if (!user || !user.password) throw new NotFoundException('User not found');

      const isMatch = await bcrypt.compare(changePasswordDto.currentPassword, user.password);
      if (!isMatch) {
          throw new BadRequestException('Incorrect current password');
      }

      const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);
      user.password = hashedPassword;
      
      await this.usersRepository.save(user);
  }

  async updateResetToken(id: number, token: string | null): Promise<void> {
      await this.usersRepository.update(id, { resetPasswordToken: token as any });
  }

  async updatePassword(id: number, hashedPassword: string): Promise<void> {
      await this.usersRepository.update(id, { password: hashedPassword });
  }
}