import ActivityLog from '../models/ActivityLog.js';
import { env } from '../config/env.js';

export async function logActivity({
  actor = null,
  actorRole = 'system',
  action,
  entityType,
  entityId = null,
  summary,
  metadata = {},
}) {
  try {
    await ActivityLog.create({
      actor,
      actorRole,
      action,
      entityType,
      entityId,
      summary,
      metadata,
    });
  } catch (err) {
    if (!env.isProd) {
      console.warn('[ActivityLog] Failed to record activity:', err.message);
    }
  }
}
