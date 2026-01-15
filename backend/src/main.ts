import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';

async function bootstrap() {
    // Create Winston Logger instance
    const logger = WinstonModule.createLogger({
        transports: [
            new winston.transports.Console({
                format: winston.format.combine(
                    winston.format.timestamp(),
                    winston.format.ms(),
                    winston.format.colorize(), // Add colors for console
                    winston.format.printf(
                        ({ timestamp, level, message, context, ms }) => {
                            return `${timestamp} [${context || 'App'}] ${level}: ${message} ${ms}`;
                        },
                    ),
                ),
            }),
            // Add File transport for production logs
            // new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
            // new winston.transports.File({ filename: 'logs/combined.log' }),
        ],
    });

    const app = await NestFactory.create(AppModule, {
        logger: logger,
    });

    // Enable CORS
    app.enableCors({
        origin: 'http://localhost:5173',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });

    await app.listen(process.env.PORT ?? 3000);
    logger.log(`Application is running on: ${await app.getUrl()}`);
}

bootstrap();
