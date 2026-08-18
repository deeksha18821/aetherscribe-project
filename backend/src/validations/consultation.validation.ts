import { z } from 'zod';

export enum InputType {
  TEXT = 'TEXT',
  VOICE = 'VOICE',
}

export enum ConsultationStatus {
  DRAFT = 'DRAFT',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export const createConsultationSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  inputType: z.nativeEnum(InputType).optional().default(InputType.TEXT),
  rawText: z.string().optional(),
  transcript: z.string().optional(),
  status: z.nativeEnum(ConsultationStatus).optional().default(ConsultationStatus.COMPLETED),
});

export const updateConsultationSchema = createConsultationSchema.partial();

export type CreateConsultationInput = z.infer<typeof createConsultationSchema>;
export type UpdateConsultationInput = z.infer<typeof updateConsultationSchema>;
