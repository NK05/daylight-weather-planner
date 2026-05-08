import { getWeatherCondition, getWeatherIcon } from "@/lib/weatherCodes";
import type { WeatherData } from "@/types/weather";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const OPEN_METEO_TIMEOUT_MS = 8000;

type GeocodingResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
};

type GeocodingResponse = {
  results?: GeocodingResult[];
};

type ForecastCurrent = {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  weather_code: number;
  wind_speed_10m: number;
  cloud_cover: number;
};

type ForecastDaily = {
  time: string[];
  sunrise: string[];
  sunset: string[];
};

type ForecastResponse = {
  timezone?: string;
  current?: ForecastCurrent;
  daily?: ForecastDaily;
};

type ValidForecastResponse = {
  timezone: string;
  current: ForecastCurrent;
  daily: ForecastDaily;
};

class OpenMeteoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OpenMeteoError";
  }
}

async function fetchJson<T>(url: URL): Promise<T> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(OPEN_METEO_TIMEOUT_MS)
  });

  if (!response.ok) {
    throw new OpenMeteoError(`Open-Meteo request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

function buildGeocodingUrl(city: string): URL {
  const url = new URL(GEOCODING_URL);
  url.searchParams.set("name", city);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");
  return url;
}

function buildForecastUrl(latitude: number, longitude: number): URL {
  const url = new URL(FORECAST_URL);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,cloud_cover"
  );
  url.searchParams.set("daily", "sunrise,sunset");
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("wind_speed_unit", "kmh");
  url.searchParams.set("timezone", "auto");
  return url;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidGeocodingResult(value: GeocodingResult | undefined): value is GeocodingResult {
  return Boolean(
    value &&
      typeof value.name === "string" &&
      typeof value.country === "string" &&
      isFiniteNumber(value.latitude) &&
      isFiniteNumber(value.longitude)
  );
}

function assertCurrentWeather(data: ForecastResponse): asserts data is ValidForecastResponse {
  const current = data.current;
  const daily = data.daily;

  if (
    !current ||
    !daily ||
    typeof data.timezone !== "string" ||
    !isFiniteNumber(current.temperature_2m) ||
    !isFiniteNumber(current.relative_humidity_2m) ||
    !isFiniteNumber(current.weather_code) ||
    !isFiniteNumber(current.wind_speed_10m) ||
    !isFiniteNumber(current.cloud_cover) ||
    typeof current.time !== "string" ||
    !Array.isArray(daily.time) ||
    !Array.isArray(daily.sunrise) ||
    !Array.isArray(daily.sunset) ||
    daily.time.length === 0 ||
    typeof daily.time[0] !== "string" ||
    typeof daily.sunrise[0] !== "string" ||
    typeof daily.sunset[0] !== "string"
  ) {
    throw new OpenMeteoError("Open-Meteo returned an unexpected forecast response");
  }
}

// Open-Meteo returns current, sunrise, and sunset as local timestamps for the requested timezone.
export function getIsDaytime(currentTime: string, sunrise: string, sunset: string): boolean {
  if (!currentTime || !sunrise || !sunset) {
    return false;
  }

  return currentTime >= sunrise && currentTime < sunset;
}

function getSunTimesForCurrentDay(currentTime: string, daily: ForecastDaily) {
  const currentDate = currentTime.slice(0, 10);
  const matchingIndex = daily.time.findIndex((date) => date === currentDate);
  const index = matchingIndex >= 0 ? matchingIndex : 0;
  const sunrise = daily.sunrise[index] ?? daily.sunrise[0];
  const sunset = daily.sunset[index] ?? daily.sunset[0];

  if (!sunrise || !sunset) {
    throw new OpenMeteoError("Open-Meteo returned incomplete sun time data");
  }

  return {
    sunrise,
    sunset
  };
}

export async function fetchWeatherForCity(city: string): Promise<WeatherData | null> {
  const geocoding = await fetchJson<GeocodingResponse>(buildGeocodingUrl(city));
  const location = geocoding.results?.find(isValidGeocodingResult);

  if (!location) {
    return null;
  }

  const forecast = await fetchJson<ForecastResponse>(
    buildForecastUrl(location.latitude, location.longitude)
  );
  assertCurrentWeather(forecast);

  const condition = getWeatherCondition(forecast.current.weather_code);
  const cloudCover = forecast.current.cloud_cover;
  const { sunrise, sunset } = getSunTimesForCurrentDay(forecast.current.time, forecast.daily);
  const isDaytime = getIsDaytime(forecast.current.time, sunrise, sunset);

  return {
    city: location.name,
    country: location.country,
    region: location.admin1,
    latitude: location.latitude,
    longitude: location.longitude,
    temperature: forecast.current.temperature_2m,
    humidity: forecast.current.relative_humidity_2m,
    windSpeed: forecast.current.wind_speed_10m,
    weatherCode: forecast.current.weather_code,
    isDaytime,
    cloudCover,
    sunrise,
    sunset,
    timezone: forecast.timezone,
    condition: condition.label,
    icon: getWeatherIcon(forecast.current.weather_code, isDaytime, cloudCover),
    observedAt: forecast.current.time
  };
}
