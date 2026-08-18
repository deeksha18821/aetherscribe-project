import { Request, Response, NextFunction } from 'express';
import { AdminService } from '../services/admin.service';
import { Role } from '../validations/auth.validation';

export class AdminController {
  static async getStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await AdminService.getStats();
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const search = req.query.search as string | undefined;
      const role = req.query.role as string | undefined;
      const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

      const result = await AdminService.getUsers({ page, limit, search, role, isActive });
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const user = await AdminService.getUserById(id);
      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      const currentAdminId = req.user!.userId;

      const user = await AdminService.updateUserStatus(id, !!isActive, currentAdminId);
      res.status(200).json({
        success: true,
        message: `User status successfully updated to ${isActive ? 'ACTIVE' : 'INACTIVE'}`,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUserRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { role } = req.body;
      const currentAdminId = req.user!.userId;

      if (role !== Role.DOCTOR && role !== Role.ADMIN) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid role specified. Supported roles: DOCTOR, ADMIN' },
        });
      }

      const user = await AdminService.updateUserRole(id, role as Role, currentAdminId);
      res.status(200).json({
        success: true,
        message: `User role successfully updated to ${role}`,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 20;
      const action = req.query.action as string | undefined;
      const userId = req.query.userId as string | undefined;
      const fromDate = req.query.from as string | undefined;
      const toDate = req.query.to as string | undefined;

      const result = await AdminService.getAuditLogs({ page, limit, action, userId, fromDate, toDate });
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
