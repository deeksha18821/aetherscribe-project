import { z } from 'zod';

export const summarizeSchema = z.object({
  consultationId: z.string().min(1, 'Consultation ID is required'),
  text: z.string().optional(),
});

export const generateSoapSchema = z.object({
  consultationId: z.string().min(1, 'Consultation ID is required'),
  text: z.string().optional(),
});

export const extractEntitiesSchema = z.object({
  text: z.string().min(1, 'Clinical text is required'),
});

export const updateSoapSchema = z.object({
  subjective: z.string().min(1, 'Subjective section cannot be blank'),
  objective: z.string().min(1, 'Objective section cannot be blank'),
  assessment: z.string().min(1, 'Assessment section cannot be blank'),
  plan: z.string().min(1, 'Plan section cannot be blank'),
});

export type SummarizeInput = z.infer<typeof summarizeSchema>;
export type GenerateSoapInput = z.infer<typeof generateSoapSchema>;
export type ExtractEntitiesInput = z.infer<typeof extractEntitiesSchema>;
export type UpdateSoapInput = z.infer<typeof updateSoapSchema>;
