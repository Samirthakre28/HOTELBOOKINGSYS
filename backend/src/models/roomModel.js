import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Room name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Room description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Room price per night is required'],
      min: [0, 'Price cannot be negative'],
    },
    images: {
      type: [String],
      default: [],
    },
    amenities: {
      type: [String],
      default: [],
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1 person'],
      default: 2,
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: {
        values: ['Deluxe', 'Executive', 'Suite', 'Presidential', 'Family', 'Penthouse'],
        message: '{VALUE} is not a valid room type',
      },
      default: 'Deluxe',
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['available', 'unavailable'],
        message: '{VALUE} is not a valid status',
      },
      default: 'available',
    },
    size: {
      type: String,
      trim: true,
    },
    view: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Room = mongoose.model('Room', roomSchema);
export default Room;
