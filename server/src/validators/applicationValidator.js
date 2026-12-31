import { z } from 'zod';
import { APPLICATION_STATUSES, DOMAINS } from '../config/constants.js';
import { objectIdSchema, optionalUrlSchema } from './common.js';

const baseApplicationFields = {
  domain: z.enum(DOMAINS, {
    errorMap: () => ({ message: 'Please select a valid internship domain' }),
  }),
  college: z
    .string({ required_error: 'College name is required' })
    .trim()
    .min(2, 'College name must be at least 2 characters')
    .max(140, 'College name cannot exceed 140 characters'),
  degree: z
    .string({ required_error: 'Degree is required' })
    .trim()
    .min(2, 'Degree must be at least 2 characters')
    .max(100, 'Degree cannot exceed 100 characters'),
  graduationYear: z.coerce
    .number({ invalid_type_error: 'Graduation year must be a number' })
    .int('Graduation year must be a whole number')
    .min(2020, 'Graduation year must be 2020 or later')
    .max(2035, 'Graduation year must be 2035 or earlier'),
  skills: z
    .union([
      z.array(z.string().trim().min(1).max(40)),
      z.string().transform((val) =>
        val
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      ),
    ])
    .optional()
    .default([]),
  githubUrl: optionalUrlSchema,
  portfolioUrl: optionalUrlSchema,
  statementOfPurpose: z
    .string({ required_error: 'Statement of purpose is required' })
    .trim()
    .min(50, 'Statement of purpose must be at least 50 characters')
    .max(1500, 'Statement of purpose cannot exceed 1500 characters'),
};

export const createApplicationSchema = z.object(baseApplicationFields).strict();

export const updateMyApplicationSchema = z
  .object({
    domain: baseApplicationFields.domain.optional(),
    college: baseApplicationFields.college.optional(),
    degree: baseApplicationFields.degree.optional(),
    graduationYear: baseApplicationFields.graduationYear.optional(),
    skills: baseApplicationFields.skills.optional(),
    githubUrl: optionalUrlSchema,
    portfolioUrl: optionalUrlSchema,
    statementOfPurpose: baseApplicationFields.statementOfPurpose.optional(),
  })
  .strict();

export const updateApplicationStatusSchema = z
  .object({
    status: z.enum(APPLICATION_STATUSES, {
      errorMap: () => ({ message: 'Invalid application status' }),
    }),
    adminNotes: z
      .string()
      .trim()
      .max(1000, 'Admin notes cannot exceed 1000 characters')
      .optional(),
  })
  .strict();

export const allocateMentorSchema = z
  .object({
    mentorId: z.union([objectIdSchema, z.null()]),
  })
  .strict();
