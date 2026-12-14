import { Router } from "express";
import { Booking } from "../models/booking.js";
import { Turf } from "../models/turf.js";
import { requireAuth } from "../middleware/auth.js";
import { getHourRainMap } from "../utils/weather.js";

const router = Router();

// GET /api/bookings/slots?turfId=...&date=YYYY-MM-DD
router.get("/slots", async (req, res) => {
  try {
    const { turfId, date } = req.query;
    if (!turfId || !date) {
      return res.status(400).json({ message: "turfId and date are required" });
    }

    const turf = await Turf.findById(turfId);
    if (!turf) {
      return res.status(404).json({ message: "Turf not found" });
    }

    const confirmed = await Booking.find({ turfId, date, status: "confirmed" });
    const bookedSet = new Set(confirmed.map((booking) => booking.startHour));
    let rainMap;
    try {
      rainMap = await getHourRainMap({ latitude: turf.lat, longitude: turf.lng, date });
    } catch {
      rainMap = { hourly: [] };
    }
    const rainByHour = new Map(
      (rainMap.hourly || []).map((hour) => [Number(hour.time.slice(11, 13)), hour]),
    );

    const slots = [];
    for (let hour = turf.openingHour; hour < turf.closingHour; hour += 1) {
      slots.push({
        startHour: hour,
        isBooked: bookedSet.has(hour),
        rainChance: rainByHour.get(hour)?.precipitationProbability ?? null,
        precipitationMm: rainByHour.get(hour)?.precipitationMm ?? null,
        price: turf.price,
      });
    }

    return res.json(slots);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/bookings
router.post("/", requireAuth, async (req, res) => {
  try {
    const { turfId, date, startHour, raincheckAtBooking = false } = req.body;
    const hour = Number(startHour);

    if (!turfId || !date || !Number.isInteger(hour)) {
      return res.status(400).json({ message: "turfId, date, and startHour are required" });
    }
    if (typeof raincheckAtBooking !== "boolean") {
      return res.status(400).json({ message: "raincheckAtBooking must be a boolean" });
    }

    const turf = await Turf.findById(turfId);
    if (!turf) {
      return res.status(404).json({ message: "Turf not found" });
    }
    if (hour < turf.openingHour || hour >= turf.closingHour) {
      return res.status(400).json({ message: "That hour is outside the turf's opening hours" });
    }

    const booking = await Booking.create({
      turfId: turf._id,
      ownerId: req.user.id,
      date,
      startHour: hour,
      amountPaid: turf.price,
      raincheckAtBooking,
    });

    return res.status(201).json(booking);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This turf slot is already booked" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/bookings/mine
router.get("/mine", requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ ownerId: req.user.id })
      .populate("turfId", "name address")
      .sort({ date: 1, startHour: 1 });
    return res.json(bookings);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/bookings/:id/mine
router.get("/:id/mine", requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    return res.json(booking);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid booking id" });
    }
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/bookings/:id/cancel
router.post("/:id/cancel", requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();
    return res.json(booking);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid booking id" });
    }
    return res.status(500).json({ message: error.message });
  }
});

export default router;
