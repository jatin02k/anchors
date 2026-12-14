import { Router } from "express";
import { Turf } from "../models/turf.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const turfs = await Turf.find().sort({ createdAt: -1 });
    return res.json(turfs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export async function geocodeAddress(params) {
  const address = typeof params === "string" ? params.trim() : params?.address?.trim();
  if (!address) {
    throw new Error("An address is required for geocoding");
  }

  const geoApiKey = process.env.GEOAPIFY_API_KEY;
  if (!geoApiKey) {
    throw new Error("Missing GEOAPIFY_API_KEY");
  }

  const url = new URL("https://api.geoapify.com/v1/geocode/search");
  url.searchParams.set("text", address);
  url.searchParams.set("limit", "1");

  const response = await fetch(url, {
    headers: { "x-api-key": geoApiKey },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Geoapify geocoding failed (${response.status})`);
  }

  const data = await response.json();
  const feature = data?.features?.[0];
  const properties = feature?.properties;
  const [geometryLon, geometryLat] = feature?.geometry?.coordinates ?? [];
  const lat = properties?.lat ?? geometryLat;
  const lng = properties?.lon ?? geometryLon;

  if (typeof lat !== "number" || typeof lng !== "number") {
    return null;
  }

  return {
    lat,
    lng,
    formatted: properties.formatted ?? null,
    properties,
  };
}

function turfFields(body) {
  return {
    name: body.name,
    sport: body.sport,
    address: body.address,
    lat: body.lat,
    lng: body.lng,
    price: body.price,
    openingHour: body.openingHour,
    closingHour: body.closingHour,
  };
}

function isGeocodeError(error) {
  return /geocod|GEOAPIFY|timeout/i.test(error.message || "");
}

router.post("/", requireAuth, async (req, res) => {
  try {
    const fields = turfFields(req.body);
    const location = await geocodeAddress(fields.address);
    if (!location) return res.status(400).json({ message: "Address could not be located" });
    fields.lat = location.lat;
    fields.lng = location.lng;

    const turf = await Turf.create({ ...fields, ownerId: req.user.id });
    return res.status(201).json(turf);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Turf creation failed:", error.name || "request error");
    return res.status(isGeocodeError(error) ? 502 : 500)
      .json({ message: isGeocodeError(error) ? "Address lookup failed. Please check the address and try again." : "Unable to create turf" });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const fields = turfFields(req.body);
    const current = await Turf.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!current) return res.status(404).json({ message: "Turf not found" });
    if (fields.address && fields.address !== current.address) {
      const location = await geocodeAddress(fields.address);
      if (!location) return res.status(400).json({ message: "Address could not be located" });
      fields.lat = location.lat;
      fields.lng = location.lng;
    } else {
      fields.lat = current.lat;
      fields.lng = current.lng;
    }
    const turf = await Turf.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user.id },
      { $set: fields },
      { new: true, runValidators: true },
    );
    if (!turf) return res.status(404).json({ message: "Turf not found" });
    return res.json(turf);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Turf update failed:", error.name || "request error");
    return res.status(isGeocodeError(error) ? 502 : 500)
      .json({ message: isGeocodeError(error) ? "Address lookup failed. Please check the address and try again." : "Unable to update turf" });
  }
});

export default router;
