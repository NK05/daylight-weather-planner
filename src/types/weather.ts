export type WeatherIconName =
  | "sun"
  | "moon"
  | "partly-cloudy-day"
  | "partly-cloudy-night"
  | "cloudy-day"
  | "cloudy-night"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "storm";

export type WeatherCondition = {
  label: string;
  icon?: WeatherIconName;
};
