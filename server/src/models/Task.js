import mongoose from 'mongoose';
import {
  DOMAINS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../config/constants.js';

const resourceLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Task title must be at least 3 characters'],
      maxlength: [120, 'Task title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true,
      maxlength: [3000, 'Task description cannot exceed 3000 characters'],
    },
    domain: {
      type: String,
      enum: {
        values: DOMAINS,
        message: 'Invalid task domain',
      },
      required: [true, 'Domain is required'],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned intern is required'],
    },
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mentor',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: 'medium',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: 'pending',
    },
    maxScore: {
      type: Number,
      default: 100,
      min: [1, 'Max score must be at least 1'],
      max: [1000, 'Max score cannot exceed 1000'],
    },
    resourceLinks: {
      type: [resourceLinkSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ domain: 1, dueDate: 1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

export default Task;
