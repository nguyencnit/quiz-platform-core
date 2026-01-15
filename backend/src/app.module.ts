import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailerModule } from '@nestjs-modules/mailer';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { QuestionsModule } from './modules/questions/questions.module';
import { ExamSessionsModule } from './modules/exam-sessions/exam-sessions.module';
import { BookmarksModule } from './modules/bookmarks/bookmarks.module';
import { QuizzesModule } from './modules/quizzes/quizzes.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { HighlightsModule } from './modules/highlights/highlights.module';
import { StorageModule } from './common/modules/storage.module'; // Import StorageModule

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                type: 'mysql',
                host: configService.get<string>('DB_HOST') || 'localhost',
                port: configService.get<number>('DB_PORT') || 3306,
                username: configService.get<string>('DB_USERNAME') || 'user',
                password:
                    configService.get<string>('DB_PASSWORD') || 'password123',
                database:
                    configService.get<string>('DB_DATABASE') ||
                    'quiz_platform_db',
                entities: [__dirname + '/**/*.entity{.ts,.js}'],
                synchronize: true,
            }),
            inject: [ConfigService],
        }),
        MailerModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                transport: {
                    host: configService.get<string>('SMTP_HOST'),
                    auth: {
                        user: configService.get<string>('SMTP_USER'),
                        pass: configService.get<string>('SMTP_PASS'),
                    },
                },
                defaults: {
                    from: `"No Reply" <${configService.get<string>('SMTP_FROM')}>`,
                },
            }),
            inject: [ConfigService],
        }),
        UsersModule,
        AuthModule,
        QuestionsModule,
        ExamSessionsModule,
        BookmarksModule,
        QuizzesModule,
        AnalyticsModule,
        HighlightsModule,
        StorageModule, // Add here
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
