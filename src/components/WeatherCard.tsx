import { WeatherIcon } from "@/components/WeatherIcon";
import { formatOpenMeteoLocalTime } from "@/lib/formatWeatherTime";
import { getWeatherVisualTheme, type WeatherVisualTheme } from "@/lib/weatherTheme";
import type { WeatherData } from "@/types/weather";

type WeatherCardProps = {
  weather: WeatherData;
};

const heroThemeClasses: Record<WeatherVisualTheme, string> = {
  day: "bg-[linear-gradient(135deg,rgba(14,165,233,0.96)_0%,rgba(6,182,212,0.9)_50%,rgba(15,118,110,0.88)_100%)]",
  night:
    "bg-[linear-gradient(135deg,rgba(2,6,23,0.98)_0%,rgba(30,41,59,0.95)_48%,rgba(67,56,202,0.82)_100%)]",
  muted:
    "bg-[linear-gradient(135deg,rgba(51,65,85,0.96)_0%,rgba(71,85,105,0.9)_52%,rgba(100,116,139,0.86)_100%)]"
};

export function WeatherCard({ weather }: WeatherCardProps) {
  const locationDetail = weather.region
    ? `${weather.region}, ${weather.country}`
    : weather.country;
  const visualTheme = getWeatherVisualTheme(weather);
  const stats = [
    {
      description: "Relative moisture",
      label: "Humidity",
      value: `${Math.round(weather.humidity)}%`
    },
    {
      description: "Surface wind",
      label: "Wind Speed",
      value: `${Math.round(weather.windSpeed)} km/h`
    },
    {
      description: "Sky coverage",
      label: "Cloud Cover",
      value: `${Math.round(weather.cloudCover)}%`
    }
  ];

  return (
    <article className="min-h-[34rem] overflow-hidden rounded-lg border border-white/65 bg-white/82 shadow-[0_34px_100px_-52px_rgba(15,23,42,0.9)] backdrop-blur-2xl transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_38px_110px_-54px_rgba(15,23,42,0.95)]">
      <div
        className={`border-b border-white/20 px-6 py-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] sm:px-8 sm:py-8 ${heroThemeClasses[visualTheme]}`}
      >
        <div className="grid gap-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/82">
              Current Conditions
            </p>
            <h2 className="mt-4 break-words text-4xl font-semibold leading-tight tracking-normal sm:text-5xl">
              {weather.city}
            </h2>
            <p className="mt-2 break-words text-sm font-medium text-white/90">
              {locationDetail}
            </p>
            <p className="mt-6 inline-flex rounded-lg border border-white/20 bg-white/14 px-3 py-2 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur">
              {weather.condition}
            </p>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between md:flex-col md:items-end">
            <div className="flex h-28 w-28 items-center justify-center rounded-lg border border-white/18 bg-white/12 text-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur sm:h-32 sm:w-32 md:h-36 md:w-36">
              <WeatherIcon
                className="h-24 w-24 text-[5.75rem] sm:h-28 sm:w-28 sm:text-[6.75rem] md:h-32 md:w-32 md:text-[7.75rem]"
                icon={weather.icon}
              />
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[4.5rem] font-semibold leading-none tracking-normal sm:text-[5.75rem]">
                {Math.round(weather.temperature)}
                <span className="align-top text-2xl font-medium text-white/72 sm:text-3xl">
                  &deg;C
                </span>
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
                Current reading
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-2 rounded-lg border border-white/90 bg-white/92 p-4 text-sm text-slate-800 shadow-[0_18px_42px_-34px_rgba(15,23,42,0.75),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <p className="break-words font-bold text-slate-950">
            {weather.isDaytime ? "Daytime" : "Nighttime"} in {weather.timezone}
          </p>
          <p className="font-medium text-slate-700">
            Updated {formatOpenMeteoLocalTime(weather.observedAt)}
          </p>
        </div>

        <dl className="grid gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              className="rounded-lg border border-slate-200/90 bg-white/76 p-4 shadow-[0_16px_36px_-30px_rgba(15,23,42,0.8),inset_0_1px_0_rgba(255,255,255,0.75)] transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white"
              key={stat.label}
            >
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                {stat.label}
              </dt>
              <dd className="mt-3 text-2xl font-semibold tracking-normal text-slate-950">
                {stat.value}
              </dd>
              <p className="mt-1 text-sm font-medium text-slate-600">{stat.description}</p>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
