import { prisma } from '../utils/prisma';
import { AppError } from '../middlewares/errorHandler';
import { Role } from '../validations/auth.validation';

export interface CreateAlertInput {
  patientId: string;
  consultationId?: string;
  type: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
}

export class AlertService {
  static async createAlert(input: CreateAlertInput) {
    // Avoid duplicate alert for same consultation and type if already unread
    if (input.consultationId) {
      const existing = await prisma.alert.findFirst({
        where: {
          consultationId: input.consultationId,
          type: input.type,
          isRead: false,
        },
      });
      if (existing) {
        return existing;
      }
    }

    return await prisma.alert.create({
      data: {
        patientId: input.patientId,
        consultationId: input.consultationId,
        type: input.type,
        severity: input.severity || 'MEDIUM',
        message: input.message,
      },
      include: {
        patient: { select: { id: true, name: true, patientCode: true } },
        consultation: { select: { id: true, consultationDate: true, doctorId: true } },
      },
    });
  }

  static async getAlerts(userId: string, userRole: Role, unreadOnly: boolean = false, limit: number = 20) {
    // Doctor isolation: If DOCTOR, return alerts linked to their consultations or patients
    const whereClause: any = {};
    if (unreadOnly) {
      whereClause.isRead = false;
    }

    if (userRole !== Role.ADMIN) {
      whereClause.OR = [
        { consultation: { doctorId: userId } },
        { consultationId: null }, // General patient notices
      ];
    }

    const [alerts, unreadCount] = await Promise.all([
      prisma.alert.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          patient: { select: { id: true, name: true, patientCode: true } },
          consultation: { select: { id: true, consultationDate: true, inputType: true } },
        },
      }),
      prisma.alert.count({
        where: {
          ...whereClause,
          isRead: false,
        },
      }),
    ]);

    return {
      alerts,
      unreadCount,
    };
  }

  static async markAsRead(alertId: string, userId: string, userRole: Role) {
    const alert = await prisma.alert.findUnique({
      where: { id: alertId },
      include: { consultation: true },
    });

    if (!alert) {
      throw new AppError('Alert not found', 404);
    }

    if (userRole !== Role.ADMIN && alert.consultation && alert.consultation.doctorId !== userId) {
      throw new AppError('Access denied. You can only dismiss alerts for your own consultations.', 403);
    }

    return await prisma.alert.update({
      where: { id: alertId },
      data: { isRead: true },
    });
  }

  static async markAllAsRead(userId: string, userRole: Role) {
    const whereClause: any = { isRead: false };
    if (userRole !== Role.ADMIN) {
      whereClause.OR = [
        { consultation: { doctorId: userId } },
        { consultationId: null },
      ];
    }

    const result = await prisma.alert.updateMany({
      where: whereClause,
      data: { isRead: true },
    });

    return { updatedCount: result.count };
  }
}
