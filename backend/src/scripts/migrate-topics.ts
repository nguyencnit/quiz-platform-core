import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { Topic } from '../modules/questions/entities/topic.entity';
import { Question } from '../modules/questions/entities/question.entity';
import { Quiz } from '../modules/quizzes/entities/quiz.entity';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const dataSource = app.get(DataSource);

    const topicRepo = dataSource.getRepository(Topic);
    const questionRepo = dataSource.getRepository(Question);
    const quizRepo = dataSource.getRepository(Quiz);

    console.log('Starting migration...');

    // 1. Create Topic "AWS SAA-C03" if not exists
    let topic = await topicRepo.findOne({ where: { name: 'AWS SAA-C03' } });
    if (!topic) {
        topic = topicRepo.create({
            name: 'AWS SAA-C03',
            description:
                'Amazon Web Services Certified Solutions Architect - Associate',
        });
        topic = await topicRepo.save(topic);
        console.log('Created Topic: AWS SAA-C03');
    } else {
        console.log('Topic AWS SAA-C03 already exists');
    }

    // 2. Update all existing questions to link to this topic
    // Note: In a real scenario, you might want to map based on the old 'topic' string field.
    // For now, we assume all current questions belong to this main topic.
    const result = await questionRepo
        .createQueryBuilder()
        .update({
            topicObj: topic,
        })
        .where(' id IS NOT NULL')
        .execute();

    console.log(
        `Updated ${result.affected} questions to link to topic AWS SAA-C03`,
    );

    // 3. Create Sample Quizzes
    const quizzesData = [
        {
            title: 'AWS SAA-C03 Practice Exam 1',
            description: 'Standard practice exam with 65 questions.',
            durationMinutes: 130,
            questionCount: 65,
            passPercentage: 72,
            topic: topic,
        },
        {
            title: 'AWS SAA-C03 Mini Quiz',
            description: 'Quick 10-question quiz to test your knowledge.',
            durationMinutes: 20,
            questionCount: 10,
            passPercentage: 70,
            topic: topic,
        },
    ];

    for (const qData of quizzesData) {
        const existingQuiz = await quizRepo.findOne({
            where: { title: qData.title },
        });
        if (!existingQuiz) {
            const quiz = quizRepo.create(qData);
            await quizRepo.save(quiz);
            console.log(`Created Quiz: ${qData.title}`);
        } else {
            console.log(`Quiz ${qData.title} already exists`);
        }
    }

    console.log('Migration completed!');
    await app.close();
}

bootstrap();
