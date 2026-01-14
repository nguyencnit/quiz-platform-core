import { Controller, Post, Body, UseGuards, Request, Param, Get } from '@nestjs/common';
import { ExamSessionsService } from './exam-sessions.service';
import { StartExamDto } from './dto/start-exam.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('exam-sessions')
@UseGuards(JwtAuthGuard)
export class ExamSessionsController {
  constructor(private readonly examSessionsService: ExamSessionsService) {}

  @Post('start')
  start(@Request() req: any, @Body() startExamDto: StartExamDto) {
    return this.examSessionsService.startExam(req.user, startExamDto);
  }

  @Post(':id/submit')
  submit(@Request() req: any, @Param('id') id: string, @Body() submitExamDto: SubmitExamDto) {
    return this.examSessionsService.submitExam(+id, submitExamDto, req.user);
  }

  @Get(':id')
  findOne(@Request() req: any, @Param('id') id: string) {
      return this.examSessionsService.findOne(+id, req.user);
  }
}