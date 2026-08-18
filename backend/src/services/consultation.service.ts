import { prisma } from '../utils/prisma';
import { CreateConsultationInput, UpdateConsultationInput } from '../validations/consultation.validation';
import { AppError } from '../middlewares/errorHandler';
import { Role } from '../validations/auth.validation';
import { AlertService } from './alert.service';

export class ConsultationService {
  static async createConsultation(input: CreateConsultationInput, doctorId: string) {
    // Verify patient exists
    const patient = await prisma.patient.findUnique({
      where: { id: input.patientId },
    });

    if (!patient) {
      throw new AppError('Patient record not found for consultation', 404);
    }

    const consultation = await prisma.consultation.create({
      data: {
        patientId: input.patientId,
        doctorId,
        inputType: input.inputType || 'TEXT',
        rawText: input.rawText || null,
        transcript: input.transcript || null,
        status: input.status || 'COMPLETED',
      },
      include: {
        patient: {
          select: {
            id: true,
            patientCode: true,
            name: true,
            gender: true,
            age: true,
          },
        },
        doctor: {
          select: {
            id: true,
            name: true,
            specialty: true,
          },
        },
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId: doctorId,
        action: 'CREATE_CONSULTATION',
        entity: 'Consultation',
        entityId: consultation.id,
      },
    });

    // Create Automated Workflow Alerts
    if (consultation.status === 'DRAFT') {
      await AlertService.createAlert({
        patientId: input.patientId,
        consultationId: consultation.id,
        type: 'INCOMPLETE_DOCUMENTATION',
        severity: 'MEDIUM',
        message: `Consultation for ${patient.name} (${patient.patientCode}) is in DRAFT status awaiting finalized notes.`,
      });
    }

    if (consultation.inputType === 'VOICE') {
      await AlertService.createAlert({
        patientId: input.patientId,
        consultationId: consultation.id,
        type: 'VOICE_TRANSCRIPT_REVIEW',
        severity: 'LOW',
        message: `Voice dictation recorded for ${patient.name}. Review transcript accuracy before signing.`,
      });
    }

    return consultation;
  }

  static async getConsultations(params: {
    userId: string;
    userRole: Role;
    patientId?: string;
    doctorId?: string;
    status?: string;
    inputType?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    // Authorization filter: Doctors see their own consultations unless Admin
    if (params.userRole !== Role.ADMIN) {
      where.doctorId = params.userId;
    } else if (params.doctorId) {
      where.doctorId = params.doctorId;
    }

    if (params.patientId) {
      where.patientId = params.patientId;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.inputType) {
      where.inputType = params.inputType;
    }

    if (params.search) {
      const searchTerm = params.search.trim();
      where.OR = [
        { patient: { name: { contains: searchTerm } } },
        { patient: { patientCode: { contains: searchTerm } } },
        { rawText: { contains: searchTerm } },
        { transcript: { contains: searchTerm } },
      ];
    }

    const [consultations, total] = await Promise.all([
      prisma.consultation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { consultationDate: 'desc' },
        include: {
          patient: {
            select: {
              id: true,
              patientCode: true,
              name: true,
              age: true,
              gender: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
              specialty: true,
            },
          },
          clinicalSummary: true,
          soapReport: true,
        },
      }),
      prisma.consultation.count({ where }),
    ]);

    return {
      consultations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getConsultationById(id: string, userId: string, userRole: Role) {
    const consultation = await prisma.consultation.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: {
          select: {
            id: true,
            name: true,
            email: true,
            specialty: true,
          },
        },
        clinicalSummary: true,
        soapReport: true,
      },
    });

    if (!consultation) {
      throw new AppError('Consultation record not found', 404);
    }

    // Role authorization check
    if (userRole !== Role.ADMIN && consultation.doctorId !== userId) {
      throw new AppError('Access denied. You are not authorized to view this consultation.', 403);
    }

    return consultation;
  }

  static async updateConsultation(
    id: string,
    input: UpdateConsultationInput,
    userId: string,
    userRole: Role
  ) {
    const existing = await prisma.consultation.findUnique({ where: { id } });

    if (!existing) {
      throw new AppError('Consultation record not found for update', 404);
    }

    if (userRole !== Role.ADMIN && existing.doctorId !== userId) {
      throw new AppError('Access denied. You can only update your own consultations.', 403);
    }

    const updated = await prisma.consultation.update({
      where: { id },
      data: {
        inputType: input.inputType,
        rawText: input.rawText,
        transcript: input.transcript,
        status: input.status,
      },
      include: {
        patient: {
          select: {
            id: true,
            patientCode: true,
            name: true,
          },
        },
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'UPDATE_CONSULTATION',
        entity: 'Consultation',
        entityId: updated.id,
      },
    });

    return updated;
  }
}
