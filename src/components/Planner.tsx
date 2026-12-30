import { Clock3, SlidersHorizontal, Wind, CloudRain } from "lucide-react";
import { clock, chance, wind, type Limits, type Slot } from "../lib/planner";
const hourText = (h: number) => String(h).padStart(2, "0") + ":00";
export function Planner({
  distinct,
  toggle,
  dates,
  currentDate,
  changeDay,
  slots,
  limits,
  setLimits,
  imperial,
  day,
  active,
  choose,
  reason,
}: {
  distinct: boolean;
  toggle: () => void;
  dates: string[];
  currentDate: string;
  changeDay: (date: string) => void;
  slots: Slot[];
  limits: Limits;
  setLimits: (v: Limits) => void;
  imperial: boolean;
  day: string;
  active: number;
  choose: (n: number) => void;
  reason: string;
}) {
  const best = slots[active];
  const update = (key: keyof Limits, n: number) =>
    setLimits({ ...limits, [key]: n });
  const ranks = slots.slice(0, 3);
  const filtered = limits.rain < 100 || Number.isFinite(limits.wind);
  const caution = best && best.peak >= 50;
  const summary = active
    ? "Alternative " + active
    : filtered
      ? "Matches your limits"
      : "Best available time";
  return (
    <section className="box planner">
      <div className="row">
        <h2>
          <Clock3 size={21} />
          Outdoor planner
        </h2>
        <span>{day}</span>
      </div>
      <div className="days">
        {dates.map((date) => (
          <button
            type="button"
            key={date}
            aria-pressed={currentDate === date}
            onClick={() => changeDay(date)}
          >
            {new Date(date + "T12:00Z").toLocaleDateString("en-GB", {
              weekday: "short",
              timeZone: "UTC",
            })}
            <b>{date.slice(8)}</b>
            <span className="sr">
              {" "}
              {new Date(date + "T12:00Z").toLocaleDateString("en-GB", {
                month: "long",
                timeZone: "UTC",
              })}
            </span>
          </button>
        ))}
      </div>
      <div className="picker">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button
            type="button"
            key={n}
            aria-label={n + "h, " + n + " hour" + (n > 1 ? "s" : "")}
            aria-pressed={limits.duration === n}
            onClick={() => update("duration", n)}
          >
            {n}h
          </button>
        ))}
      </div>
      <div
        className={"result " + (best && !caution ? "mint" : "amber")}
        aria-live="polite"
      >
        {best ? (
          <>
            <div className="resultLabel">{summary}</div>
            <strong>
              {clock(best.start)} – {clock(best.end)}
            </strong>
            <div className="measures">
              <span>
                <CloudRain size={17} /> {chance(best.peak)} peak hourly chance
              </span>
              <span>
                <Wind size={17} /> {wind(best.wind, imperial)}
              </span>
            </div>
            <p>
              {caution
                ? "At least one hour has a 50% or higher chance of precipitation."
                : active
                  ? "Another full daylight block within your settings."
                  : slots.length === 1
                    ? "Only one option fits these settings."
                    : slots[1].peak === best.peak
                      ? slots[1].wind === best.wind
                        ? "The next option has the same forecast peaks. This one starts earlier."
                        : "Same peak chance as the next option, with lighter winds."
                      : "Next best peaks at " +
                        chance(slots[1].peak) +
                        " precipitation chance."}
            </p>
          </>
        ) : (
          <>
            <strong>No matching window</strong>
            <p>
              {reason ||
                "Try a different day, a shorter duration or wider limits."}
            </p>
          </>
        )}
      </div>
      {ranks.length > 1 && (
        <div className="ranks">
          {ranks.map((s, i) => (
            <button
              type="button"
              key={s.start}
              aria-pressed={active === i}
              aria-label={
                clock(s.start) +
                " " +
                chance(s.peak) +
                " peak hourly chance, wind " +
                wind(s.wind, imperial)
              }
              onClick={() => choose(i)}
            >
              {clock(s.start)} <small>{chance(s.peak)}</small>
            </button>
          ))}
        </div>
      )}
      <details>
        <summary>
          <SlidersHorizontal size={16} /> Adjust limits &amp; hours
        </summary>
        <label className="distinct">
          <input type="checkbox" checked={distinct} onChange={toggle} /> Show
          non-overlapping times only
        </label>
        <div className="limits">
          {(["rain", "wind", "from", "until"] as const).map((key) => {
            const options =
              key === "rain"
                ? [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
                : key === "wind"
                  ? [5, 10, 15, 20, 25, 30, 40, 50, 60, Infinity]
                  : Array.from(
                      { length: 24 },
                      (_, i) => i + Number(key === "until"),
                    );
            return (
              <label key={key}>
                {
                  {
                    rain: "Max precipitation",
                    wind: "Max wind",
                    from: "Earliest start",
                    until: "Finish by",
                  }[key]
                }
                <select
                  value={String(limits[key])}
                  onChange={(e) => update(key, Number(e.target.value))}
                >
                  {options.map((n) => (
                    <option key={n} value={String(n)}>
                      {key === "rain"
                        ? chance(n)
                        : key === "wind"
                          ? Number.isFinite(n)
                            ? wind(n, imperial)
                            : "Any speed"
                          : hourText(n)}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      </details>
    </section>
  );
}
