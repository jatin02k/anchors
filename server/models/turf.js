import mongoose from "mongoose";

const turfSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sport: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    openingHour: {
      type: Number,
      required: true,
      min: 0,
      max: 23,
      validate: Number.isInteger,
    },
    closingHour: {
      type: Number,
      required: true,
      min: 1,
      max: 24,
      validate: Number.isInteger,
    },
  },
  {
    timestamps: true,
  },
);

export const Turf = mongoose.model("Turf", turfSchema);
