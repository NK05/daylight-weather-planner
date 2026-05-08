import type { WeatherCondition, WeatherIconName } from "@/types/weather";

const weatherCodes: Record<number, WeatherCondition> = {
  0: { label: "Clear sky" },
  1: { label: "Mainly clear" },
  2: { label: "Partly cloudy" },
  3: { label: "Overcast" },
  45: { label: "Fog", icon: "fog" },
  48: { label: "Rime fog", icon: "fog" },
  51: { label: "Light drizzle", icon: "drizzle" },
  53: { label: "Moderate drizzle", icon: "drizzle" },
  55: { label: "Dense drizzle", icon: "drizzle" },
  56: { label: "Light freezing drizzle", icon: "drizzle" },
  57: { label: "Dense freezing drizzle", icon: "drizzle" },
  61: { label: "Slight rain", icon: "rain" },
  63: { label: "Moderate rain", icon: "rain" },
  65: { label: "Heavy rain", icon: "rain" },
  66: { label: "Light freezing rain", icon: "rain" },
  67: { label: "Heavy freezing rain", icon: "rain" },
  71: { label: "Slight snow", icon: "snow" },
  73: { label: "Moderate snow", icon: "snow" },
  75: { label: "Heavy snow", icon: "snow" },
  77: { label: "Snow grains", icon: "snow" },
  80: { label: "Slight rain showers", icon: "rain" },
  81: { label: "Moderate rain showers", icon: "rain" },
  82: { label: "Violent rain showers", icon: "rain" },
  85: { label: "Slight snow showers", icon: "snow" },
  86: { label: "Heavy snow showers", icon: "snow" },
  95: { label: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm with hail", icon: "storm" },
  99: { label: "Severe thunderstorm with hail", icon: "storm" }
};

export function getWeatherCondition(code: number): WeatherCondition {
  return weatherCodes[code] ?? { label: "Unknown conditions" };
}

export function getWeatherIcon(
  code: number,
  isDaytime: boolean,
  cloudCover: number
): WeatherIconName {
  const condition = getWeatherCondition(code);

  if (condition.icon) {
    return condition.icon;
  }

  if (cloudCover <= 20) {
    return isDaytime ? "sun" : "moon";
  }

  if (cloudCover <= 70) {
    return isDaytime ? "partly-cloudy-day" : "partly-cloudy-night";
  }

  return isDaytime ? "cloudy-day" : "cloudy-night";
}
