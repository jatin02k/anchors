import { Router } from "express";

const router = Router();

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

export default router;
