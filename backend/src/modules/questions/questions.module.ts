import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuestionsService } from './questions.service';
import { QuestionsController } from './questions.controller';
import { TopicsController } from './topics.controller';
import { Question } from './entities/question.entity';
import { Option } from './entities/option.entity';
import { Topic } from './entities/topic.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Question, Option, Topic])],
    controllers: [QuestionsController, TopicsController],
    providers: [QuestionsService],
    exports: [QuestionsService],
})
export class QuestionsModule {}
