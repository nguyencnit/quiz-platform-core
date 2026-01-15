import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { User, UserRole } from '../modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const dataSource = app.get(DataSource);
    const userRepository = dataSource.getRepository(User);

    const adminEmail = 'admin@example.com';
    const adminPassword = 'admin123';

    console.log('Checking for admin user...');
    const existingAdmin = await userRepository.findOne({
        where: { email: adminEmail },
    });

    if (existingAdmin) {
        console.log('Admin user already exists.');
        // Ensure role is admin
        if (existingAdmin.role !== UserRole.ADMIN) {
            existingAdmin.role = UserRole.ADMIN;
            await userRepository.save(existingAdmin);
            console.log('Updated existing user to ADMIN role.');
        }
    } else {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        const newAdmin = userRepository.create({
            email: adminEmail,
            password: hashedPassword,
            fullName: 'System Administrator',
            role: UserRole.ADMIN,
        });
        await userRepository.save(newAdmin);
        console.log(`Admin user created: ${adminEmail} / ${adminPassword}`);
    }

    await app.close();
}

bootstrap();
