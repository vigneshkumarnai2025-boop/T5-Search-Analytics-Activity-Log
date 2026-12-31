import mongoose from 'mongoose';
import { DOMAINS } from '../config/constants.js';

const mentorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Mentor name is required'],
      trim: true,
      minlength: [2, 'Mentor name must be at least 2 characters'],
      maxlength: [80, 'Mentor name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Mentor email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    domain: {
      type: String,
      enum: {
        values: DOMAINS,
        message: 'Invalid mentor domain',
      },
      required: [true, 'Mentor domain is required'],
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    company: {
      type: String,
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
      default: 'Megthiran',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [600, 'Bio cannot exceed 600 characters'],
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    maxInterns: {
      type: Number,
      default: 5,
      min: [1, 'maxInterns must be at least 1'],
      max: [50, 'maxInterns cannot exceed 50'],
    },
    isActive: {
      type: Boolean,
      default: true,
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

mentorSchema.index({ domain: 1, isActive: 1 });

const Mentor = mongoose.model('Mentor', mentorSchema);

export default Mentor;
