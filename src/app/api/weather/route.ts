import { NextRequest, NextResponse } from "next/server";

import { fetchWeatherForCity } from "@/lib/openMeteo";
import type { WeatherApiError, WeatherApiSuccess } from "@/types/weather";

export const dynamic = "force-dynamic";

const MAX_CITY_LENGTH = 100;

function errorResponse(
  error: WeatherApiError["error"],
  code: WeatherApiError["code"],
  status: number
) {
  return NextResponse.json<WeatherApiError>({ code, error }, { status });
}

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams.get("city")?.replace(/\s+/g, " ").trim() ?? "";

  if (!city) {
    return errorResponse("Enter a city name to search.", "EMPTY_SEARCH", 400);
  }

  if (city.length > MAX_CITY_LENGTH) {
    return errorResponse(
      "City names must be 100 characters or fewer.",
      "INVALID_SEARCH",
      400
    );
  }

  try {
    const weather = await fetchWeatherForCity(city);

    if (!weather) {
      return errorResponse(`No weather results found for "${city}".`, "CITY_NOT_FOUND", 404);
    }

    return NextResponse.json<WeatherApiSuccess>({ weather });
  } catch (error) {
    console.error("Weather API route failed", error);

    return errorResponse(
      "Weather data is temporarily unavailable. Please try again in a moment.",
      "FAILED_API_REQUEST",
      502
    );
  }
}
