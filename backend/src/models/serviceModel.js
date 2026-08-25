import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Service price is required'],
      min: [0, 'Price cannot be negative'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true,
      enum: {
        values: ['Spa', 'Restaurant', 'Conference', 'Conference Room', 'Events', 'Transport', 'Airport Transfer', 'Other'],
        message: '{VALUE} is not a valid service category',
      },
      default: 'Spa',
    },
    duration: {
      type: String,
      trim: true,
      default: 'Standard',
    },
    amenities: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['active', 'inactive'],
        message: '{VALUE} is not a valid status',
      },
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

export const Service = mongoose.model('Service', serviceSchema);
export default Service;
