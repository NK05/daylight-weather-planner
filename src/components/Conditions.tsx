import {
  CloudLightning,
  CloudFog,
  CloudRain,
  CloudMoon,
  CloudSun,
  Moon,
  Sun,
  Cloud,
  Snowflake,
  Wind,
  Droplets,
  Sunset,
} from "lucide-react";
import { getWeatherCondition } from "@/lib/weatherCodes";
import { temp, clock, wind, type Report } from "@/lib/planner";
import { Landscape } from "./Landscape";
export function Icon({
  code,
  day = true,
  size = 25,
}: {
  code: number;
  day?: boolean;
  size?: number;
}) {
  const I =
    code >= 95
      ? CloudLightning
      : code === 85 || code === 86 || (code >= 71 && code <= 77)
        ? Snowflake
        : code >= 51
          ? CloudRain
          : code >= 45
            ? CloudFog
            : code === 3
              ? Cloud
              : code > 0
                ? day
                  ? CloudSun
                  : CloudMoon
                : day
                  ? Sun
                  : Moon;
  return (
    <I
      aria-label={getWeatherCondition(code).label}
      role="img"
      size={size}
      strokeWidth={1.8}
      className={code < 3 && day ? "gold" : code >= 51 ? "blue" : "slate"}
    />
  );
}
export function Conditions({
  data,
  imperial,
}: {
  data: Report;
  imperial: boolean;
}) {
  const t = (v: number) => temp(v, imperial);
  return (
    <section className={"hero " + (!data.now.day ? "night" : "")}>
      <Landscape
        day={data.now.day}
        code={data.now.code}
        twilight={[data.days[0].rise, data.days[0].set].some(
          (x) =>
            x &&
            Math.abs(Date.parse(x + "Z") - Date.parse(data.now.time + "Z")) <
              3600000,
        )}
      />
      <div className="heroInfo">
        <div className="nowLabel">Current conditions</div>
        <div className="condition">
          <Icon code={data.now.code} day={data.now.day} size={26} />
          {getWeatherCondition(data.now.code).label}
        </div>
        <strong>{t(data.now.temp)}</strong>
        <div>
          Feels like {t(data.feels)}
          <span className="highlow">
            High {t(data.days[0].high)} / Low {t(data.days[0].low)}
          </span>
        </div>
      </div>
      <div className="stats">
        {[
          [Droplets, "Humidity", data.humidity + "%"],
          [Wind, "Wind", wind(data.now.wind, imperial)],
          [Cloud, "Cloud cover", data.cloud + "%"],
          [Sunset, "Sunset", clock(data.days[0].set)],
        ].map(([I, k, v]) => {
          const StatIcon = I as typeof Cloud;
          return (
            <div key={String(k)}>
              <StatIcon size={20} />
              <div>
                <small>{String(k)}</small>
                {String(v)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
