import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { Topic } from '../modules/questions/entities/topic.entity';
import {
    Question,
    Difficulty,
} from '../modules/questions/entities/question.entity';
import { Option } from '../modules/questions/entities/option.entity';
import { Quiz } from '../modules/quizzes/entities/quiz.entity';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const dataSource = app.get(DataSource);

    console.log('🚀 Starting Full Data Seeding...');

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
        // 1. Clean up old data (Order matters due to Foreign Keys)
        console.log('🧹 Cleaning up old data...');
        // Note: We keep Users table intact
        await queryRunner.query('SET FOREIGN_KEY_CHECKS = 0');
        await queryRunner.query('TRUNCATE TABLE user_answers');
        await queryRunner.query('TRUNCATE TABLE exam_sessions');
        await queryRunner.query('TRUNCATE TABLE bookmarks');
        await queryRunner.query('TRUNCATE TABLE options');
        await queryRunner.query('TRUNCATE TABLE questions');
        await queryRunner.query('TRUNCATE TABLE quizzes');
        await queryRunner.query('TRUNCATE TABLE topics');
        await queryRunner.query('SET FOREIGN_KEY_CHECKS = 1');

        // 2. Read JSON Data
        const dataPath = path.join(__dirname, '../../data/saa-c03-data.json');
        if (!fs.existsSync(dataPath)) {
            throw new Error(`Data file not found at ${dataPath}`);
        }
        const rawData = fs.readFileSync(dataPath, 'utf8');
        const questionsData = JSON.parse(rawData);
        console.log(`📂 Found ${questionsData.length} questions in JSON file.`);

        // 3. Create Topics & Questions
        // Group questions by topic ID from JSON to create Topic entities
        const topicMap = new Map<number, Topic>();
        const createdQuestions: Question[] = [];

        for (const qData of questionsData) {
            const topicId = qData.topic || 1; // Default to 1 if missing

            // Create Topic if not exists in map
            if (!topicMap.has(topicId)) {
                const newTopic = queryRunner.manager.create(Topic, {
                    name: `SAA-C03 Part ${topicId}`,
                    description: `Questions from section ${topicId} of the AWS SAA-C03 exam dump.`,
                });
                const savedTopic = await queryRunner.manager.save(newTopic);
                topicMap.set(topicId, savedTopic);
                console.log(`   - Created Topic: ${savedTopic.name}`);
            }

            const topic = topicMap.get(topicId);

            if (!topic) {
                console.error(`Failed to get topic ${topicId}`);
                continue;
            }

            // Create Question
            const question = queryRunner.manager.create(Question, {
                content: qData.question,
                topic: topic.name, // Legacy string field
                topicObj: topic, // New relation
                difficulty: Difficulty.MEDIUM,
                explanation: qData.source
                    ? `Source discussion: ${qData.source}`
                    : 'No explanation provided.',
                source: qData.source,
                externalId: qData.question_number?.toString(),
            });

            const savedQuestion = await queryRunner.manager.save(question);

            // Create Options
            const options = Object.entries(qData.answers).map(
                ([key, value]) => {
                    return queryRunner.manager.create(Option, {
                        content: value as string,
                        isCorrect: qData.correct_answer.includes(key),
                        question: savedQuestion,
                    });
                },
            );

            await queryRunner.manager.save(options);
            createdQuestions.push(savedQuestion);
        }
        console.log(
            `✅ Imported ${createdQuestions.length} questions into ${topicMap.size} topics.`,
        );

        // 4. Create Standard Quizzes
        console.log('Creating Quizzes...');

        // Quiz 1: Full Exam Simulation
        const fullExam = queryRunner.manager.create(Quiz, {
            title: 'AWS SAA-C03 Full Mock Exam',
            description:
                'A complete simulation of the real exam. 65 questions, 130 minutes.',
            durationMinutes: 130,
            questionCount: 65,
            passPercentage: 72,
            // No specific topic link means it pulls from ALL topics
        });
        await queryRunner.manager.save(fullExam);

        // Quiz 2: Quick Practice
        const quickQuiz = queryRunner.manager.create(Quiz, {
            title: 'Quick 20-Question Check',
            description: 'A short quiz to test your readiness quickly.',
            durationMinutes: 30,
            questionCount: 20,
            passPercentage: 70,
        });
        await queryRunner.manager.save(quickQuiz);

        // Quiz 3: Topic-specific Quizzes (Create a quiz for each topic found)
        for (const [id, topic] of topicMap.entries()) {
            const topicQuiz = queryRunner.manager.create(Quiz, {
                title: `Practice: ${topic.name}`,
                description: `Focus on questions from ${topic.name} only.`,
                durationMinutes: 45,
                questionCount: 30, // Or fewer if topic has less
                passPercentage: 70,
                topic: topic, // Link to specific topic
            });
            await queryRunner.manager.save(topicQuiz);
        }

        await queryRunner.commitTransaction();
        console.log('🎉 Seeding Completed Successfully!');
    } catch (err) {
        console.error('❌ Seeding Failed:', err);
        await queryRunner.rollbackTransaction();
    } finally {
        await queryRunner.release();
        await app.close();
    }
}

bootstrap();
