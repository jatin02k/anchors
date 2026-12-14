/**
 * Get hourly precipitation for a location. Pass latitude/longitude (or lat/lon).
 * An optional date in YYYY-MM-DD format limits the response to that day.
 */
export async function getHourRainMap(params = {}) {
  const latitude = Number(params.latitude ?? params.lat);
  const longitude = Number(params.longitude ?? params.lon ?? params.lng);

  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Valid latitude and longitude are required for the weather forecast");
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("hourly", "precipitation,precipitation_probability");
  url.searchParams.set("timezone", "auto");

  if (params.date !== undefined) {
    const date = params.date instanceof Date
      ? params.date.toISOString().slice(0, 10)
      : String(params.date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
      throw new Error("date must use YYYY-MM-DD format");
    }
    url.searchParams.set("start_date", date);
    url.searchParams.set("end_date", date);
  } else {
    url.searchParams.set("forecast_days", "7");
  }

  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    throw new Error(`Weather forecast request failed (${response.status})`);
  }

  const data = await response.json();
  const times = data?.hourly?.time;
  const precipitation = data?.hourly?.precipitation;
  const precipitationProbability = data?.hourly?.precipitation_probability;
  if (!Array.isArray(times) || !Array.isArray(precipitation)) {
    throw new Error("Weather provider returned an unexpected hourly forecast");
  }

  return {
    latitude: data.latitude,
    longitude: data.longitude,
    timezone: data.timezone,
    hourly: times.map((time, index) => ({
      time,
      precipitationMm: precipitation[index] ?? null,
      precipitationProbability: precipitationProbability?.[index] ?? null,
    })),
  };
}
