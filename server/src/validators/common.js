import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const idParamSchema = z.object({
  id: objectIdSchema,
});

export const optionalUrlSchema = z
  .union([z.literal(''), z.string().trim().url('Must be a valid URL (include https://)')])
  .optional()
  .default('');

export const requiredUrlSchema = z
  .string({ required_error: 'URL is required' })
  .trim()
  .url('Must be a valid URL (include https://)')
  .refine((val) => /^https?:\/\//i.test(val), {
    message: 'URL must start with http:// or https://',
  });
