"use client";

import { useCallback, useEffect, useState } from "react";

import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingState } from "@/components/LoadingState";
import { SearchForm } from "@/components/SearchForm";
import { WeatherCard } from "@/components/WeatherCard";
import { getWeatherVisualTheme, type WeatherVisualTheme } from "@/lib/weatherTheme";
import type { WeatherApiResponse, WeatherData } from "@/types/weather";

type WeatherDashboardProps = {
  initialCity: string;
};

const MAX_CITY_LENGTH = 100;

class WeatherClientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WeatherClientError";
  }
}

function normalizeCityInput(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

async function parseWeatherResponse(response: Response): Promise<WeatherData> {
  let body: WeatherApiResponse | null = null;

  try {
    body = (await response.json()) as WeatherApiResponse;
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new WeatherClientError(
      body && "error" in body
        ? body.error
        : "Weather data is temporarily unavailable. Please try again in a moment."
    );
  }

  if (!body || "error" in body || !("weather" in body)) {
    throw new WeatherClientError(
      "Weather data is temporarily unavailable. Please try again in a moment."
    );
  }

  return body.weather;
}

async function requestWeather(city: string): Promise<WeatherData> {
  try {
    const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);

    return await parseWeatherResponse(response);
  } catch (error) {
    if (error instanceof WeatherClientError) {
      throw error;
    }

    throw new WeatherClientError(
      "Unable to reach the weather service. Check your connection and try again."
    );
  }
}

const pageThemeClasses: Record<
  WeatherVisualTheme,
  {
    background: string;
    eyebrow: string;
    heading: string;
    copy: string;
  }
> = {
  day: {
    background:
      "bg-[linear-gradient(180deg,rgba(255,255,255,0.86)_0%,rgba(240,249,255,0.76)_38%,rgba(226,232,240,0.92)_100%),linear-gradient(135deg,#dbeafe_0%,#bae6fd_46%,#ecfeff_100%)]",
    eyebrow: "text-sky-800",
    heading: "text-slate-950",
    copy: "text-slate-700"
  },
  night: {
    background:
      "bg-[linear-gradient(180deg,rgba(15,23,42,0.05)_0%,rgba(15,23,42,0.52)_100%),linear-gradient(135deg,#020617_0%,#111827_40%,#312e81_100%)]",
    eyebrow: "text-indigo-100",
    heading: "text-white",
    copy: "text-indigo-50"
  },
  muted: {
    background:
      "bg-[linear-gradient(180deg,rgba(248,250,252,0.78)_0%,rgba(226,232,240,0.78)_42%,rgba(148,163,184,0.84)_100%),linear-gradient(135deg,#f8fafc_0%,#cbd5e1_48%,#64748b_100%)]",
    eyebrow: "text-slate-700",
    heading: "text-slate-950",
    copy: "text-slate-700"
  }
};

export function WeatherDashboard({ initialCity }: WeatherDashboardProps) {
  const [query, setQuery] = useState(initialCity);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const searchWeather = useCallback(async (city: string) => {
    if (isLoading) {
      return;
    }

    const trimmedCity = normalizeCityInput(city);

    if (trimmedCity !== city) {
      setQuery(trimmedCity);
    }

    if (!trimmedCity) {
      setWeather(null);
      setError("Enter a city name to search.");
      return;
    }

    if (trimmedCity.length > MAX_CITY_LENGTH) {
      setWeather(null);
      setError("City names must be 100 characters or fewer.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setWeather(null);

    try {
      const nextWeather = await requestWeather(trimmedCity);
      setWeather(nextWeather);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to request weather data. Check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  useEffect(() => {
    let isMounted = true;

    requestWeather(initialCity)
      .then((initialWeather) => {
        if (isMounted) {
          setWeather(initialWeather);
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Failed to request weather data. Check your connection and try again."
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [initialCity]);

  const visualTheme = getWeatherVisualTheme(weather);
  const theme = pageThemeClasses[visualTheme];

  return (
    <main
      className={`min-h-screen overflow-hidden px-4 py-6 text-slate-950 transition-colors duration-700 sm:px-6 lg:px-8 ${theme.background}`}
    >
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col justify-center gap-6 py-2 sm:py-8 lg:gap-8">
        <header className="flex flex-col gap-4 px-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${theme.eyebrow}`}>
              Live Weather Intelligence
            </p>
            <h1
              className={`mt-3 text-4xl font-semibold leading-tight tracking-normal transition-colors sm:text-5xl ${theme.heading}`}
            >
              Weather at a glance
            </h1>
            <p className={`mt-3 max-w-xl text-sm leading-6 transition-colors ${theme.copy}`}>
              Search any city for current conditions, local day or night context, and
              clean weather metrics.
            </p>
          </div>
          <p className={`text-xs font-medium uppercase tracking-[0.16em] ${theme.copy}`}>
            Open-Meteo
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)] lg:items-start">
          <section
            aria-labelledby="weather-search-heading"
            className="rounded-lg border border-white/65 bg-white/78 p-5 shadow-[0_28px_80px_-50px_rgba(15,23,42,0.85)] backdrop-blur-2xl transition duration-300 hover:bg-white/88 hover:shadow-[0_32px_90px_-52px_rgba(15,23,42,0.9)] sm:p-6"
          >
            <h2 className="text-base font-semibold text-slate-950" id="weather-search-heading">
              Search location
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-700">Default: Harare</p>
            <div className="mt-5">
              <SearchForm
                isLoading={isLoading}
                onChange={setQuery}
                onSubmit={searchWeather}
                value={query}
              />
            </div>
          </section>

          <section aria-busy={isLoading} aria-label="Weather result" className="min-h-[34rem]">
            {isLoading ? <LoadingState /> : null}
            {!isLoading && error ? <ErrorMessage message={error} /> : null}
            {!isLoading && !error && weather ? <WeatherCard weather={weather} /> : null}
          </section>
        </div>
      </div>
    </main>
  );
}
