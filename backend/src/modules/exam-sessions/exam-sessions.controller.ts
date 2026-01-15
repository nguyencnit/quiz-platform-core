import { Controller, Post, Body, UseGuards, Request, Param, Get, Delete, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ExamSessionsService } from './exam-sessions.service';
import { StartExamDto } from './dto/start-exam.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PdfService } from '../../common/services/pdf.service';

@Controller('exam-sessions')
@UseGuards(JwtAuthGuard)
export class ExamSessionsController {
  constructor(
      private readonly examSessionsService: ExamSessionsService,
      private readonly pdfService: PdfService
  ) {}

  @Post('start')
  start(@Request() req: any, @Body() startExamDto: StartExamDto) {
    return this.examSessionsService.startExam(req.user, startExamDto);
  }

  @Get('history')
  getHistory(@Request() req: any) {
      return this.examSessionsService.getHistory(req.user);
  }

  @Post(':id/submit')
  submit(@Request() req: any, @Param('id') id: string, @Body() submitExamDto: SubmitExamDto) {
    return this.examSessionsService.submitExam(+id, submitExamDto, req.user);
  }

  @Get(':id')
  findOne(@Request() req: any, @Param('id') id: string) {
      return this.examSessionsService.findOne(+id, req.user);
  }

  @Delete(':id')
  delete(@Request() req: any, @Param('id') id: string) {
      return this.examSessionsService.deleteSession(+id, req.user);
  }

  @Get(':id/pdf')
  async downloadPdf(@Request() req: any, @Param('id') id: string, @Res() res: Response) {
      const session = await this.examSessionsService.findOne(+id, req.user);
      const buffer = await this.pdfService.generateExamReport(session);

      res.set({
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename=exam-report-${id}.pdf`,
          'Content-Length': buffer.length,
      });

      res.end(buffer);
  }
}