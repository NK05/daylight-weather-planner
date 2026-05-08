import type { WeatherIconName } from "@/types/weather";

type WeatherIconProps = {
  icon: WeatherIconName;
  className?: string;
};

const iconClassMap: Record<WeatherIconName, string> = {
  sun: "wi wi-day-sunny",
  moon: "wi wi-night-clear",
  "partly-cloudy-day": "wi wi-day-cloudy",
  "partly-cloudy-night": "wi wi-night-alt-cloudy",
  "cloudy-day": "wi wi-cloudy",
  "cloudy-night": "wi wi-cloudy",
  fog: "wi wi-fog",
  drizzle: "wi wi-showers",
  rain: "wi wi-rain",
  snow: "wi wi-snow",
  storm: "wi wi-thunderstorm"
};

export function WeatherIcon({ icon, className = "" }: WeatherIconProps) {
  const iconClassName = iconClassMap[icon] ?? "wi wi-strong-wind";

  return (
    <i
      aria-hidden="true"
      className={`${iconClassName} inline-flex items-center justify-center text-7xl leading-none ${className}`}
    />
  );
}
