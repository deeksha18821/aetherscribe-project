import { Request, Response, NextFunction } from 'express';
import { AlertService } from '../services/alert.service';
import { Role } from '../validations/auth.validation';

export class AlertController {
  static async getAlerts(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const unreadOnly = req.query.unreadOnly === 'true';
      const limit = parseInt(req.query.limit as string, 10) || 20;

      const result = await AlertService.getAlerts(userId, userRole, unreadOnly, limit);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const { id } = req.params;

      const result = await AlertService.markAsRead(id, userId, userRole);
      res.status(200).json({
        success: true,
        message: 'Alert marked as read',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;

      const result = await AlertService.markAllAsRead(userId, userRole);
      res.status(200).json({
        success: true,
        message: 'All alerts marked as read',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
