import { prisma } from '../utils/prisma';
import { AppError } from '../middlewares/errorHandler';
import { Role } from '../validations/auth.validation';

export class AdminService {
  static async getStats() {
    const [
      totalUsers,
      totalDoctors,
      totalPatients,
      totalConsultations,
      voiceConsultations,
      aiSummaries,
      soapReports,
      unreadAlerts,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: Role.DOCTOR } }),
      prisma.patient.count(),
      prisma.consultation.count(),
      prisma.consultation.count({ where: { inputType: 'VOICE' } }),
      prisma.clinicalSummary.count(),
      prisma.sOAPReport.count(),
      prisma.alert.count({ where: { isRead: false } }),
    ]);

    return {
      totalUsers,
      totalDoctors,
      totalPatients,
      totalConsultations,
      voiceConsultations,
      aiSummaries,
      soapReports,
      unreadAlerts,
    };
  }

  static async getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: boolean;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.search && params.search.trim()) {
      where.OR = [
        { name: { contains: params.search.trim(), mode: 'insensitive' } },
        { email: { contains: params.search.trim(), mode: 'insensitive' } },
        { specialty: { contains: params.search.trim(), mode: 'insensitive' } },
      ];
    }

    if (params.role) {
      where.role = params.role;
    }

    if (params.isActive !== undefined) {
      where.isActive = params.isActive;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          specialty: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              consultations: true,
              auditLogs: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        specialty: true,
        createdAt: true,
        updatedAt: true,
        consultations: {
          take: 10,
          orderBy: { consultationDate: 'desc' },
          select: {
            id: true,
            consultationDate: true,
            inputType: true,
            status: true,
            patient: { select: { id: true, name: true, patientCode: true } },
          },
        },
        auditLogs: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  static async updateUserStatus(targetUserId: string, isActive: boolean, currentAdminId: string) {
    if (targetUserId === currentAdminId && !isActive) {
      throw new AppError('You cannot deactivate your own active administrator account.', 400);
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new AppError('Target user not found', 404);
    }

    // Safety: Prevent deactivating the last active administrator
    if (targetUser.role === Role.ADMIN && !isActive) {
      const activeAdminCount = await prisma.user.count({
        where: { role: Role.ADMIN, isActive: true },
      });
      if (activeAdminCount <= 1) {
        throw new AppError('Action denied: Cannot deactivate the last remaining active administrator.', 400);
      }
    }

    const updated = await prisma.user.update({
      where: { id: targetUserId },
      data: { isActive },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        specialty: true,
        updatedAt: true,
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: currentAdminId,
        action: isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
        entity: 'User',
        entityId: targetUserId,
      },
    });

    return updated;
  }

  static async updateUserRole(targetUserId: string, newRole: Role, currentAdminId: string) {
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new AppError('Target user not found', 404);
    }

    // Safety: Prevent removing admin role from the last active admin
    if (targetUser.role === Role.ADMIN && newRole !== Role.ADMIN) {
      const activeAdminCount = await prisma.user.count({
        where: { role: Role.ADMIN, isActive: true },
      });
      if (activeAdminCount <= 1) {
        throw new AppError('Action denied: Cannot remove administrator privileges from the last active administrator.', 400);
      }
    }

    const updated = await prisma.user.update({
      where: { id: targetUserId },
      data: { role: newRole },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        specialty: true,
        updatedAt: true,
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: currentAdminId,
        action: 'UPDATE_USER_ROLE',
        entity: 'User',
        entityId: targetUserId,
      },
    });

    return updated;
  }

  static async getAuditLogs(params: {
    page?: number;
    limit?: number;
    action?: string;
    userId?: string;
    fromDate?: string;
    toDate?: string;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.action && params.action !== 'ALL') {
      where.action = params.action;
    }

    if (params.userId) {
      where.userId = params.userId;
    }

    if (params.fromDate || params.toDate) {
      where.createdAt = {};
      if (params.fromDate) where.createdAt.gte = new Date(params.fromDate);
      if (params.toDate) where.createdAt.lte = new Date(params.toDate);
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
