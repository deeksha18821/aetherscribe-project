import { Request, Response, NextFunction } from 'express';
import { PatientService } from '../services/patient.service';

export class PatientController {
  static async createPatient(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const patient = await PatientService.createPatient(req.body, userId);
      res.status(201).json({
        success: true,
        message: 'Patient registered successfully',
        data: { patient },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPatients(req: Request, res: Response, next: NextFunction) {
    try {
      const { search, gender, bloodGroup, page, limit } = req.query;
      const result = await PatientService.getPatients({
        search: search ? String(search) : undefined,
        gender: gender ? String(gender) : undefined,
        bloodGroup: bloodGroup ? String(bloodGroup) : undefined,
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

  static async getPatientById(req: Request, res: Response, next: NextFunction) {
    try {
      const patient = await PatientService.getPatientById(req.params.id);
      res.status(200).json({
        success: true,
        data: { patient },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updatePatient(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const patient = await PatientService.updatePatient(req.params.id, req.body, userId);
      res.status(200).json({
        success: true,
        message: 'Patient updated successfully',
        data: { patient },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deletePatient(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const result = await PatientService.deletePatient(req.params.id, userId);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}
