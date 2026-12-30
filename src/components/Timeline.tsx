import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { chance, clock, temp, wind, type Slot, type Hour } from "@/lib/planner";
import { Icon } from "./Conditions";
export function Timeline({
  week,
  hours,
  slot,
  label,
  offset,
  move,
  imperial,
}: {
  week: Hour[];
  hours: Hour[];
  slot?: Slot;
  label: string;
  offset: number;
  move: (v: number) => void;
  imperial: boolean;
}) {
  const [metric, setMetric] = useState("Precipitation");
  const slice = hours.slice(offset, offset + 8);
  const values = slice.map((h) =>
    metric === "Wind" ? h.wind : metric === "Temperature" ? h.temp : h.rain,
  );
  const numbers = week.map((h) => (metric === "Wind" ? h.wind : h.temp));
  const base = metric === "Temperature" ? Math.min(...numbers) - 2 : 0;
  const top =
    metric === "Precipitation" ? 100 : Math.max(...numbers, base + 1) + 1;
  const match = (h: Hour) => slot && h.time >= slot.start && h.time < slot.end;
  return (
    <section className="box timeline">
      <div className="row">
        <h2>Hourly forecast</h2>
        <span>{label}</span>
        <div className="move">
          <button
            type="button"
            aria-label="Earlier hours"
            disabled={!offset}
            onClick={() => move(Math.max(0, offset - 8))}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            aria-label="Later hours"
            disabled={offset + 8 >= hours.length}
            onClick={() => move(Math.min(hours.length - 1, offset + 8))}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="metrics">
        {["Precipitation", "Temperature", "Wind"].map((m) => (
          <button
            type="button"
            key={m}
            aria-pressed={metric === m}
            onClick={() => setMetric(m)}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="bars">
        {slice.map((h, i) => {
          const v = values[i];
          return (
            <div className={match(h) ? "chosen" : ""} key={h.epoch}>
              <small>{clock(h.time)}</small>
              <Icon code={h.code} day={h.day} size={22} />
              <div className="bar">
                <i
                  style={{
                    height:
                      v === null
                        ? "0%"
                        : Math.max(0, (100 * (v - base)) / (top - base)) + "%",
                  }}
                />
              </div>
              <b>
                {v === null
                  ? "—"
                  : metric === "Precipitation"
                    ? chance(v)
                    : metric === "Temperature"
                      ? temp(v, imperial)
                      : wind(v, imperial).split(" ")[0]}
              </b>
              <small>
                {metric === "Temperature"
                  ? chance(h.rain)
                  : temp(h.temp, imperial)}
              </small>
              {match(h) && <span className="sr">Selected window</span>}
            </div>
          );
        })}
      </div>
      <div className="legend">
        {metric === "Wind"
          ? imperial
            ? "Wind in mph"
            : "Wind in km/h"
          : metric === "Temperature"
            ? "Temperature trend"
            : "Chance of precipitation"}{" "}
        · Hour starting at local time
      </div>
      {slot && (
        <button
          type="button"
          className="jump"
          onClick={() =>
            move(
              Math.max(
                0,
                Math.min(
                  hours.length - 8,
                  hours.findIndex((h) => h.time === slot.start) - 1,
                ),
              ),
            )
          }
        >
          Show selected window · {clock(slot.start)} – {clock(slot.end)}
        </button>
      )}
    </section>
  );
}
