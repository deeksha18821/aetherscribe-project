import axios, { AxiosError } from 'axios';
import { config } from '../config/env';
import { prisma } from '../utils/prisma';
import { AppError } from '../middlewares/errorHandler';
import { Role } from '../validations/auth.validation';
import { AlertService } from './alert.service';

export class AIService {
  private static aiClient = axios.create({
    baseURL: config.aiServiceUrl,
    timeout: 15000, // 15 seconds timeout
    headers: { 'Content-Type': 'application/json' },
  });

  private static handleAxiosError(error: any) {
    if (axios.isAxiosError(error)) {
      const axiosErr = error as AxiosError<any>;
      if (axiosErr.code === 'ECONNABORTED' || axiosErr.message.includes('timeout')) {
        throw new AppError('AI service processing timed out (408)', 408);
      }
      if (!axiosErr.response) {
        throw new AppError('AI service is currently unavailable (503)', 503);
      }
      const status = axiosErr.response.status || 500;
      const message = axiosErr.response.data?.detail || axiosErr.response.data?.message || 'AI processing error';
      throw new AppError(message, status);
    }
    throw error;
  }

  static async extractEntities(text: string) {
    try {
      const response = await this.aiClient.post('/ai/extract-entities', { text });
      return response.data;
    } catch (error) {
      this.handleAxiosError(error);
    }
  }

  static async summarizeConsultation(consultationId: string, inputText?: string, userId?: string, userRole?: Role) {
    // 1. Verify consultation exists and user is authorized
    const consultation = await prisma.consultation.findUnique({
      where: { id: consultationId },
      include: { clinicalSummary: true },
    });

    if (!consultation) {
      throw new AppError('Consultation record not found', 404);
    }

    if (userRole && userRole !== Role.ADMIN && consultation.doctorId !== userId) {
      throw new AppError('Access denied. You can only summarize your own consultations.', 403);
    }

    const textToProcess = inputText || consultation.rawText || consultation.transcript;

    if (!textToProcess || !textToProcess.trim()) {
      throw new AppError('No clinical text or transcript available in consultation to summarize', 400);
    }

    // 2. Call Python FastAPI AI Service
    try {
      const response = await this.aiClient.post('/ai/summarize', { text: textToProcess });
      const { summary, entities, disclaimer } = response.data;

      // 3. Upsert ClinicalSummary in PostgreSQL via Prisma
      const summaryRecord = await prisma.clinicalSummary.upsert({
        where: { consultationId },
        update: {
          summary,
          entities: JSON.stringify(entities),
        },
        create: {
          consultationId,
          summary,
          entities: JSON.stringify(entities),
        },
      });

      // 4. Create Audit Log & Workflow Alert
      if (userId) {
        await prisma.auditLog.create({
          data: {
            userId,
            action: 'GENERATE_SUMMARY',
            entity: 'ClinicalSummary',
            entityId: summaryRecord.id,
          },
        });

        await AlertService.createAlert({
          patientId: consultation.patientId,
          consultationId,
          type: 'AI_REPORT_REVIEW',
          severity: 'LOW',
          message: 'AI Clinical Summary generated. Please review and validate.',
        });
      }

      return {
        summary: summaryRecord.summary,
        entities: typeof summaryRecord.entities === 'string' ? JSON.parse(summaryRecord.entities) : summaryRecord.entities,
        disclaimer,
      };
    } catch (error) {
      this.handleAxiosError(error);
    }
  }

  static async generateSoapReport(consultationId: string, inputText?: string, userId?: string, userRole?: Role) {
    // 1. Verify consultation exists and user is authorized
    const consultation = await prisma.consultation.findUnique({
      where: { id: consultationId },
      include: { soapReport: true },
    });

    if (!consultation) {
      throw new AppError('Consultation record not found', 404);
    }

    if (userRole && userRole !== Role.ADMIN && consultation.doctorId !== userId) {
      throw new AppError('Access denied. You can only generate SOAP reports for your own consultations.', 403);
    }

    const textToProcess = inputText || consultation.rawText || consultation.transcript;

    if (!textToProcess || !textToProcess.trim()) {
      throw new AppError('No clinical text or transcript available in consultation to generate SOAP report', 400);
    }

    // 2. Call Python FastAPI AI Service
    try {
      const response = await this.aiClient.post('/ai/generate-soap', { text: textToProcess });
      const { subjective, objective, assessment, plan, disclaimer } = response.data;

      // 3. Upsert SOAPReport in PostgreSQL via Prisma
      const soapRecord = await prisma.sOAPReport.upsert({
        where: { consultationId },
        update: {
          subjective,
          objective,
          assessment,
          plan,
        },
        create: {
          consultationId,
          subjective,
          objective,
          assessment,
          plan,
        },
      });

      // 4. Create Audit Log
      if (userId) {
        await prisma.auditLog.create({
          data: {
            userId,
            action: 'GENERATE_SOAP',
            entity: 'SOAPReport',
            entityId: soapRecord.id,
          },
        });
      }

      return {
        subjective: soapRecord.subjective,
        objective: soapRecord.objective,
        assessment: soapRecord.assessment,
        plan: soapRecord.plan,
        disclaimer,
      };
    } catch (error) {
      this.handleAxiosError(error);
    }
  }

  static async updateSoapReport(
    consultationId: string,
    soapData: { subjective: string; objective: string; assessment: string; plan: string },
    userId: string,
    userRole: Role
  ) {
    const consultation = await prisma.consultation.findUnique({
      where: { id: consultationId },
    });

    if (!consultation) {
      throw new AppError('Consultation record not found', 404);
    }

    if (userRole !== Role.ADMIN && consultation.doctorId !== userId) {
      throw new AppError('Access denied. You can only update SOAP reports for your own consultations.', 403);
    }

    const soapRecord = await prisma.sOAPReport.upsert({
      where: { consultationId },
      update: {
        subjective: soapData.subjective,
        objective: soapData.objective,
        assessment: soapData.assessment,
        plan: soapData.plan,
      },
      create: {
        consultationId,
        subjective: soapData.subjective,
        objective: soapData.objective,
        assessment: soapData.assessment,
        plan: soapData.plan,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: 'UPDATE_SOAP',
        entity: 'SOAPReport',
        entityId: soapRecord.id,
      },
    });

    return {
      subjective: soapRecord.subjective,
      objective: soapRecord.objective,
      assessment: soapRecord.assessment,
      plan: soapRecord.plan,
      disclaimer: "AI-generated SOAP report is for assistance only and must be reviewed by a qualified healthcare professional.",
    };
  }
}
