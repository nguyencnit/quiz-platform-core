import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { QuestionsService } from '../modules/questions/questions.service';
import { Difficulty } from '../modules/questions/entities/question.entity';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const questionsService = app.get(QuestionsService);

    const dataPath = path.join(__dirname, '../../data/saa-c03-data.json');

    if (!fs.existsSync(dataPath)) {
        console.error(`File not found: ${dataPath}`);
        await app.close();
        return;
    }

    const rawData = fs.readFileSync(dataPath, 'utf8');
    const questions = JSON.parse(rawData);

    console.log(`Found ${questions.length} questions to import...`);

    for (const q of questions) {
        // Map answers object to array of options
        const options = Object.entries(q.answers).map(([key, value]) => {
            // Check if this option key is in the correct_answer string
            // Note: correct_answer can be single char "A" or multiple "AC" or "A, C"
            const isCorrect = q.correct_answer.includes(key);
            return {
                content: value as string,
                isCorrect: isCorrect,
            };
        });

        await questionsService.create({
            content: q.question,
            topic: `Topic ${q.topic}`, // Or map topic ID to name if you have a mapping
            difficulty: Difficulty.MEDIUM, // Default difficulty
            explanation: `Source: ${q.source}`, // Using source as explanation for now
            options: options,
        });

        console.log(`Imported question ${q.question_number}`);
    }

    console.log('Seeding completed!');
    await app.close();
}

bootstrap();
