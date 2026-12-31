import mongoose from 'mongoose';
import { DOMAINS, APPLICATION_STATUSES } from '../config/constants.js';

const applicationSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Intern reference is required'],
      unique: true,
    },
    domain: {
      type: String,
      enum: {
        values: DOMAINS,
        message: 'Invalid internship domain selected',
      },
      required: [true, 'Domain is required'],
    },
    college: {
      type: String,
      required: [true, 'College or institution name is required'],
      trim: true,
      maxlength: [140, 'College name cannot exceed 140 characters'],
    },
    degree: {
      type: String,
      required: [true, 'Degree / program is required'],
      trim: true,
      maxlength: [100, 'Degree cannot exceed 100 characters'],
    },
    graduationYear: {
      type: Number,
      required: [true, 'Graduation year is required'],
      min: [2020, 'Graduation year must be 2020 or later'],
      max: [2035, 'Graduation year must be 2035 or earlier'],
    },
    skills: {
      type: [String],
      default: [],
      set: (list) =>
        Array.isArray(list)
          ? [...new Set(list.map((s) => String(s).trim()).filter(Boolean))].slice(0, 20)
          : [],
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    statementOfPurpose: {
      type: String,
      required: [true, 'Statement of purpose is required'],
      trim: true,
      minlength: [50, 'Statement of purpose must be at least 50 characters'],
      maxlength: [1500, 'Statement of purpose cannot exceed 1500 characters'],
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'pending',
    },
    assignedMentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mentor',
      default: null,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Admin notes cannot exceed 1000 characters'],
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

applicationSchema.index({ status: 1, domain: 1 });
applicationSchema.index({ assignedMentor: 1 });
applicationSchema.index({ createdAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
