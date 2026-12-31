import { z } from 'zod';
import { DOMAINS } from '../config/constants.js';
import { optionalUrlSchema } from './common.js';

export const createMentorSchema = z
  .object({
    name: z
      .string({ required_error: 'Mentor name is required' })
      .trim()
      .min(2, 'Mentor name must be at least 2 characters')
      .max(80, 'Mentor name cannot exceed 80 characters'),
    email: z
      .string({ required_error: 'Mentor email is required' })
      .trim()
      .email('Please provide a valid email address')
      .toLowerCase(),
    domain: z.enum(DOMAINS, {
      errorMap: () => ({ message: 'Please select a valid domain' }),
    }),
    title: z
      .string({ required_error: 'Title is required' })
      .trim()
      .min(2, 'Title must be at least 2 characters')
      .max(100, 'Title cannot exceed 100 characters'),
    company: z.string().trim().max(100).optional().default('Megthiran'),
    bio: z.string().trim().max(600).optional().default(''),
    linkedinUrl: optionalUrlSchema,
    maxInterns: z.coerce
      .number({ invalid_type_error: 'Max interns must be a number' })
      .int()
      .min(1, 'Max interns must be at least 1')
      .max(50, 'Max interns cannot exceed 50')
      .optional()
      .default(5),
    isActive: z.boolean().optional().default(true),
  })
  .strict();

export const updateMentorSchema = createMentorSchema.partial().strict();
