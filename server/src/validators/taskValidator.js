import { z } from 'zod';
import {
  DOMAINS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../config/constants.js';
import { objectIdSchema, requiredUrlSchema } from './common.js';

const resourceLinkSchema = z.object({
  label: z.string().trim().min(1, 'Link label is required').max(80),
  url: requiredUrlSchema,
});

export const createTaskSchema = z
  .object({
    title: z
      .string({ required_error: 'Task title is required' })
      .trim()
      .min(3, 'Task title must be at least 3 characters')
      .max(120, 'Task title cannot exceed 120 characters'),
    description: z
      .string({ required_error: 'Task description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(3000, 'Description cannot exceed 3000 characters'),
    domain: z.enum(DOMAINS, {
      errorMap: () => ({ message: 'Please select a valid domain' }),
    }),
    assignedTo: objectIdSchema,
    mentor: z.union([objectIdSchema, z.null()]).optional(),
    priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
    dueDate: z.coerce.date({
      errorMap: () => ({ message: 'Please provide a valid due date' }),
    }),
    maxScore: z.coerce.number().int().min(1).max(1000).optional().default(100),
    resourceLinks: z.array(resourceLinkSchema).max(10).optional().default([]),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(3).max(120).optional(),
    description: z.string().trim().min(10).max(3000).optional(),
    domain: z.enum(DOMAINS).optional(),
    assignedTo: objectIdSchema.optional(),
    mentor: z.union([objectIdSchema, z.null()]).optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    dueDate: z.coerce.date().optional(),
    status: z.enum(TASK_STATUSES).optional(),
    maxScore: z.coerce.number().int().min(1).max(1000).optional(),
    resourceLinks: z.array(resourceLinkSchema).max(10).optional(),
  })
  .strict();

export const updateMyTaskStatusSchema = z
  .object({
    status: z.enum(['in_progress'], {
      errorMap: () => ({
        message: 'Interns can only move a task to in_progress. Submit work to mark it submitted.',
      }),
    }),
  })
  .strict();
