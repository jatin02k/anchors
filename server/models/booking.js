import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    turfId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Turf",
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Store slot dates at UTC midnight so equivalent dates produce the same index key.
    date: {
      type: Date,
      required: true,
      set: (value) => {
        if (value == null) return value;
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        date.setUTCHours(0, 0, 0, 0);
        return date;
      },
    },
    startHour: {
      type: Number,
      required: true,
      min: 0,
      max: 23,
      validate: Number.isInteger,
    },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
      required: true,
    },
    amountPaid: {
      type: Number,
      required: true,
      min: 0,
    },
    refund: {
      type: Number,
      default: 0,
      min: 0,
    },
    raincheckAtBooking: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Cancelled bookings release the slot; only one confirmed booking can occupy it.
bookingSchema.index(
  { turfId: 1, date: 1, startHour: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "confirmed" },
    name: "unique_confirmed_turf_slot",
  },
);

export const Booking = mongoose.model("Booking", bookingSchema);
