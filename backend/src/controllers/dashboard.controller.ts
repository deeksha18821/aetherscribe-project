import { Request, Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { Role } from '../validations/auth.validation';

export class DashboardController {
  static async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;

      const stats = await DashboardService.getStats(userId, userRole);
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const days = parseInt(req.query.days as string, 10) || 7;
      const fromDate = req.query.from as string | undefined;
      const toDate = req.query.to as string | undefined;

      const analytics = await DashboardService.getAnalytics(userId, userRole, days, fromDate, toDate);
      res.status(200).json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  }
}
