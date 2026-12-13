/**
 * Starter Mongoose model.
 *
 * It is a minimal example of the pattern every VYORA model will follow:
 * a schema, a few validation rules and a JSON transform that hides internals.
 * Replace or extend it as the real business features arrive.
 */
import mongoose from 'mongoose';

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [120, 'Business name cannot exceed 120 characters'],
    },
    ownerName: {
      type: String,
      trim: true,
      maxlength: [120, 'Owner name cannot exceed 120 characters'],
    },
    businessType: {
      type: String,
      trim: true,
      default: 'general',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    // Optional in India - only registered businesses have one.
    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [15, 'GSTIN must be 15 characters'],
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

const Business = mongoose.model('Business', businessSchema);

export default Business;
