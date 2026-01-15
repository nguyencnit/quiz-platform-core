import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';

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

    @Get('mistake-bank')
    getMistakeBank(@Request() req: any) {
        return this.analyticsService.getMistakeBank(req.user);
    }

    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get('admin/stats')
    getAdminStats() {
        return this.analyticsService.getAdminStats();
    }

    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get('admin/chart-data')
    getAdminChartData() {
        return this.analyticsService.getAdminChartData();
    }

    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get('admin/recent-activity')
    getRecentActivity() {
        return this.analyticsService.getRecentActivity();
    }
}
