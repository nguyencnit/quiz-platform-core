import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Topic } from './entities/topic.entity';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

@Controller('topics')
export class TopicsController {
  constructor(
    @InjectRepository(Topic)
    private topicsRepository: Repository<Topic>,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query('search') search?: string) {
    const whereCondition = search ? { name: Like(`%${search}%`) } : {};
    return this.topicsRepository.find({ where: whereCondition });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  create(@Body() createTopicDto: CreateTopicDto) {
    const topic = this.topicsRepository.create(createTopicDto);
    return this.topicsRepository.save(topic);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateTopicDto: UpdateTopicDto) {
    const topic = await this.topicsRepository.findOne({ where: { id: +id } });
    if (!topic) throw new NotFoundException('Topic not found');
    
    this.topicsRepository.merge(topic, updateTopicDto);
    return this.topicsRepository.save(topic);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    const topic = await this.topicsRepository.findOne({ 
        where: { id: +id },
        relations: ['questions'] 
    });
    
    if (!topic) throw new NotFoundException('Topic not found');
    
    if (topic.questions && topic.questions.length > 0) {
        throw new BadRequestException('Cannot delete topic with associated questions. Please delete or reassign questions first.');
    }

    return this.topicsRepository.remove(topic);
  }
}