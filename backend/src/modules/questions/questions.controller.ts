import { Controller, Get, Post, Body, Param, UseGuards, Query, Patch, Delete, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { StorageService } from '../../common/services/storage.service';

@Controller('questions')
export class QuestionsController {
  constructor(
      private readonly questionsService: QuestionsService,
      private readonly storageService: StorageService
  ) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  create(@Body() createQuestionDto: CreateQuestionDto) {
    return this.questionsService.create(createQuestionDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async importQuestions(@UploadedFile() file: any) {
      if (!file) {
          throw new BadRequestException('File is required');
      }
      return this.questionsService.importQuestions(file.buffer);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('upload-image')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(@UploadedFile() file: any) {
      if (!file) {
          throw new BadRequestException('File is required');
      }
      if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          throw new BadRequestException('Only image files are allowed!');
      }
      
      const url = await this.storageService.uploadFile(file);
      return { url };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(
      @Query('page') page: number = 1,
      @Query('limit') limit: number = 10,
      @Query('search') search?: string,
      @Query('topicId') topicId?: string
  ) {
    return this.questionsService.findAll(page, limit, search, topicId ? +topicId : undefined);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.questionsService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateQuestionDto: UpdateQuestionDto) {
      return this.questionsService.update(+id, updateQuestionDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
      return this.questionsService.remove(+id);
  }
}