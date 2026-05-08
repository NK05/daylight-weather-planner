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

export type WeatherData = {
  city: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDaytime: boolean;
  cloudCover: number;
  sunrise: string;
  sunset: string;
  timezone: string;
  condition: string;
  icon: WeatherIconName;
  observedAt: string;
};

export type WeatherApiSuccess = {
  weather: WeatherData;
};

export type WeatherApiErrorCode =
  | "EMPTY_SEARCH"
  | "INVALID_SEARCH"
  | "CITY_NOT_FOUND"
  | "FAILED_API_REQUEST";

export type WeatherApiError = {
  code: WeatherApiErrorCode;
  error: string;
};

export type WeatherApiResponse = WeatherApiSuccess | WeatherApiError;
