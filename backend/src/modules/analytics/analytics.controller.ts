import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('question/:id')
  getQuestionStats(@Request() req: any, @Param('id') id: string) {
    return this.analyticsService.getQuestionStats(req.user, +id);
  }

  @Get('topics')
  getTopicStats(@Request() req: any) {
      return this.analyticsService.getTopicStats(req.user);
  }

  @Get('quiz/:id')
  getQuizStats(@Request() req: any, @Param('id') id: string) {
      return this.analyticsService.getQuizStats(req.user, +id);
  }
}