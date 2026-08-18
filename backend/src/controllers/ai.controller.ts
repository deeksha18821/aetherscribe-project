import { Request, Response, NextFunction } from 'express';
import { AIService } from '../services/ai.service';
import { Role } from '../validations/auth.validation';

export class AIController {
  static async extractEntities(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AIService.extractEntities(req.body.text);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async summarize(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const { consultationId, text } = req.body;

      const result = await AIService.summarizeConsultation(consultationId, text, userId, userRole);
      res.status(200).json({
        success: true,
        message: 'Clinical summary generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateSoap(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const { consultationId, text } = req.body;

      const result = await AIService.generateSoapReport(consultationId, text, userId, userRole);
      res.status(200).json({
        success: true,
        message: 'SOAP report generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateSoap(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role as Role;
      const { consultationId } = req.params;
      const { subjective, objective, assessment, plan } = req.body;

      const result = await AIService.updateSoapReport(
        consultationId,
        { subjective, objective, assessment, plan },
        userId,
        userRole
      );

      res.status(200).json({
        success: true,
        message: 'SOAP report updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
