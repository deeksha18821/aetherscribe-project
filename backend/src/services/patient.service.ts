import { prisma } from '../utils/prisma';
import { CreatePatientInput, UpdatePatientInput } from '../validations/patient.validation';
import { AppError } from '../middlewares/errorHandler';

const calculateAge = (dateOfBirth: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  return Math.max(0, age);
};

const generatePatientCode = async (): Promise<string> => {
  const count = await prisma.patient.count();
  const nextNum = 1001 + count;
  let code = `PAT-${nextNum}`;

  // Ensure uniqueness
  let existing = await prisma.patient.findUnique({ where: { patientCode: code } });
  let attempts = 0;
  while (existing && attempts < 10) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    code = `PAT-${randomSuffix}`;
    existing = await prisma.patient.findUnique({ where: { patientCode: code } });
    attempts++;
  }
  return code;
};

export class PatientService {
  static async createPatient(input: CreatePatientInput, userId: string) {
    const dob = new Date(input.dateOfBirth);
    const age = calculateAge(dob);
    const patientCode = await generatePatientCode();

    const patient = await prisma.patient.create({
      data: {
        patientCode,
        name: input.name,
        dateOfBirth: dob,
        age,
        gender: input.gender,
        phone: input.phone || null,
        email: input.email || null,
        bloodGroup: input.bloodGroup || null,
        allergies: input.allergies || null,
        medicalHistory: input.medicalHistory || null,
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'CREATE_PATIENT',
        entity: 'Patient',
        entityId: patient.id,
      },
    });

    return patient;
  }

  static async getPatients(params: {
    search?: string;
    gender?: string;
    bloodGroup?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.search) {
      const searchTerm = params.search.trim();
      where.OR = [
        { name: { contains: searchTerm } },
        { patientCode: { contains: searchTerm } },
        { phone: { contains: searchTerm } },
        { email: { contains: searchTerm } },
      ];
    }

    if (params.gender) {
      where.gender = params.gender;
    }

    if (params.bloodGroup) {
      where.bloodGroup = params.bloodGroup;
    }

    const [patients, total] = await Promise.all([
      prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.patient.count({ where }),
    ]);

    return {
      patients,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getPatientById(id: string) {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        consultations: {
          orderBy: { consultationDate: 'desc' },
          take: 5,
        },
        alerts: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!patient) {
      throw new AppError('Patient record not found', 404);
    }

    return patient;
  }

  static async updatePatient(id: string, input: UpdatePatientInput, userId: string) {
    const existing = await prisma.patient.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Patient record not found for update', 404);
    }

    const updateData: any = { ...input };

    if (input.dateOfBirth) {
      const dob = new Date(input.dateOfBirth);
      updateData.dateOfBirth = dob;
      updateData.age = calculateAge(dob);
    }

    const updatedPatient = await prisma.patient.update({
      where: { id },
      data: updateData,
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'UPDATE_PATIENT',
        entity: 'Patient',
        entityId: updatedPatient.id,
      },
    });

    return updatedPatient;
  }

  static async deletePatient(id: string, userId: string) {
    const existing = await prisma.patient.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Patient record not found for deletion', 404);
    }

    await prisma.patient.delete({ where: { id } });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'DELETE_PATIENT',
        entity: 'Patient',
        entityId: id,
      },
    });

    return { message: 'Patient record deleted successfully' };
  }
}
