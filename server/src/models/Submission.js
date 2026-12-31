import mongoose from 'mongoose';
import { SUBMISSION_STATUSES } from '../config/constants.js';

const submissionSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: [true, 'Task reference is required'],
    },
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Intern reference is required'],
    },
    repoUrl: {
      type: String,
      required: [true, 'Repository URL is required'],
      trim: true,
    },
    liveUrl: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1500, 'Submission notes cannot exceed 1500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: SUBMISSION_STATUSES,
      default: 'submitted',
    },
    score: {
      type: Number,
      min: [0, 'Score cannot be negative'],
      max: [1000, 'Score cannot exceed 1000'],
      default: null,
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: [1500, 'Feedback cannot exceed 1500 characters'],
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    revision: {
      type: Number,
      default: 1,
      min: 1,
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

submissionSchema.index({ task: 1, intern: 1 }, { unique: true });
submissionSchema.index({ status: 1, submittedAt: -1 });
submissionSchema.index({ intern: 1, submittedAt: -1 });

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission;
