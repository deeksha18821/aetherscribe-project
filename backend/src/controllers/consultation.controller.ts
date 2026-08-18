import { Request, Response, NextFunction } from 'express';
import { ConsultationService } from '../services/consultation.service';
import { Role } from '../validations/auth.validation';

export class ConsultationController {
  static async createConsultation(req: Request, res: Response, next: NextFunction) {
    try {
      const doctorId = req.user!.userId;
      const consultation = await ConsultationService.createConsultation(req.body, doctorId);
      res.status(201).json({
        success: true,
        message: 'Consultation session saved successfully',
        data: { consultation },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getConsultations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const { patientId, doctorId, status, inputType, search, page, limit } = req.query;

      const result = await ConsultationService.getConsultations({
        userId,
        userRole,
        patientId: patientId ? String(patientId) : undefined,
        doctorId: doctorId ? String(doctorId) : undefined,
        status: status ? String(status) : undefined,
        inputType: inputType ? String(inputType) : undefined,
        search: search ? String(search) : undefined,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 10,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getConsultationById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const consultation = await ConsultationService.getConsultationById(
        req.params.id,
        userId,
        userRole
      );
      res.status(200).json({
        success: true,
        data: { consultation },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateConsultation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const consultation = await ConsultationService.updateConsultation(
        req.params.id,
        req.body,
        userId,
        userRole
      );
      res.status(200).json({
        success: true,
        message: 'Consultation record updated successfully',
        data: { consultation },
      });
    } catch (error) {
      next(error);
    }
  }
}
