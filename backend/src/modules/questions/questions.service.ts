import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, DataSource } from 'typeorm';
import { Question, Difficulty } from './entities/question.entity';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { Topic } from './entities/topic.entity';
import { Option } from './entities/option.entity';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(Question)
    private questionsRepository: Repository<Question>,
    private dataSource: DataSource,
  ) {}

  async create(createQuestionDto: CreateQuestionDto): Promise<Question> {
    const question = this.questionsRepository.create(createQuestionDto);
    return this.questionsRepository.save(question);
  }

  async findAll(page: number = 1, limit: number = 10, search?: string, topicId?: number): Promise<{ data: Question[], total: number }> {
    const skip = (page - 1) * limit;
    
    const whereCondition: any = {};

    if (search) {
        whereCondition.content = Like(`%${search}%`);
    }

    if (topicId) {
        whereCondition.topicObj = { id: topicId };
    }

    const [data, total] = await this.questionsRepository.findAndCount({
        where: whereCondition,
        relations: ['options', 'topicObj'],
        take: limit,
        skip: skip,
        order: { id: 'DESC' }
    });

    return { data, total };
  }

  async findOne(id: number): Promise<Question | null> {
    return this.questionsRepository.findOne({
      where: { id },
      relations: ['options', 'topicObj'],
    });
  }

  async update(id: number, updateQuestionDto: UpdateQuestionDto): Promise<Question> {
      const question = await this.findOne(id);
      if (!question) throw new NotFoundException('Question not found');
      
      this.questionsRepository.merge(question, updateQuestionDto);
      return this.questionsRepository.save(question);
  }

  async remove(id: number): Promise<void> {
      const question = await this.findOne(id);
      if (!question) throw new NotFoundException('Question not found');
      await this.questionsRepository.remove(question);
  }

  async findByTopic(topicName: string): Promise<Question[]> {
    return this.questionsRepository.find({
      where: [
          { topic: topicName },
          { topicObj: { name: topicName } }
      ],
      relations: ['options', 'topicObj'],
    });
  }

  async findByTopicId(topicId: number): Promise<Question[]> {
      return this.questionsRepository.createQueryBuilder('question')
        .leftJoinAndSelect('question.options', 'options')
        .leftJoinAndSelect('question.topicObj', 'topicObj')
        .where('topicObj.id = :topicId', { topicId })
        .getMany();
  }

  async importQuestions(fileBuffer: Buffer): Promise<{ count: number }> {
      let questionsData;
      try {
          questionsData = JSON.parse(fileBuffer.toString('utf8'));
      } catch (e) {
          throw new BadRequestException('Invalid JSON file');
      }

      if (!Array.isArray(questionsData)) {
          throw new BadRequestException('JSON must be an array of questions');
      }

      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
          const topicMap = new Map<string, Topic>();
          let count = 0;

          for (const qData of questionsData) {
              if (!qData.question || !qData.answers || !qData.correct_answer) {
                  continue;
              }

              const topicName = qData.topic ? (typeof qData.topic === 'number' ? `Topic ${qData.topic}` : qData.topic) : 'General';
              
              if (!topicMap.has(topicName)) {
                  let topic = await queryRunner.manager.findOne(Topic, { where: { name: topicName } });
                  if (!topic) {
                      topic = queryRunner.manager.create(Topic, { name: topicName });
                      topic = await queryRunner.manager.save(topic);
                  }
                  topicMap.set(topicName, topic);
              }
              const topic = topicMap.get(topicName);

              const question = queryRunner.manager.create(Question, {
                  content: qData.question,
                  topic: topicName,
                  topicObj: topic,
                  difficulty: Difficulty.MEDIUM,
                  explanation: qData.source || '',
                  source: qData.source,
                  externalId: qData.question_number?.toString(),
              });
              const savedQuestion = await queryRunner.manager.save(question);

              const options = Object.entries(qData.answers).map(([key, value]) => {
                  return queryRunner.manager.create(Option, {
                      content: value as string,
                      isCorrect: qData.correct_answer.includes(key),
                      question: savedQuestion
                  });
              });
              await queryRunner.manager.save(options);
              count++;
          }

          await queryRunner.commitTransaction();
          return { count };

      } catch (err) {
          await queryRunner.rollbackTransaction();
          throw err;
      } finally {
          await queryRunner.release();
      }
  }
}