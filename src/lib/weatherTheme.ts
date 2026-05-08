import type { WeatherData, WeatherIconName } from "@/types/weather";

export type WeatherVisualTheme = "day" | "night" | "muted";

const mutedConditionIcons = new Set<WeatherIconName>([
  "cloudy-day",
  "cloudy-night",
  "drizzle",
  "rain",
  "snow",
  "storm",
  "fog"
]);

export function getWeatherVisualTheme(weather: WeatherData | null): WeatherVisualTheme {
  if (!weather) {
    return "day";
  }

  if (weather.cloudCover > 70 || mutedConditionIcons.has(weather.icon)) {
    return "muted";
  }

  return weather.isDaytime ? "day" : "night";
}
