import { z } from 'zod';
import { objectIdSchema, optionalUrlSchema, requiredUrlSchema } from './common.js';

export const createSubmissionSchema = z
  .object({
    taskId: objectIdSchema,
    repoUrl: requiredUrlSchema,
    liveUrl: optionalUrlSchema,
    notes: z
      .string()
      .trim()
      .max(1500, 'Notes cannot exceed 1500 characters')
      .optional()
      .default(''),
  })
  .strict();

export const reviewSubmissionSchema = z
  .object({
    status: z.enum(['under_review', 'approved', 'revision_requested'], {
      errorMap: () => ({
        message: 'Status must be under_review, approved, or revision_requested',
      }),
    }),
    score: z.union([z.coerce.number().min(0).max(1000), z.null()]).optional(),
    feedback: z
      .string()
      .trim()
      .max(1500, 'Feedback cannot exceed 1500 characters')
      .optional()
      .default(''),
  })
  .strict();
