"use client";
import { separateSlots } from "@/lib/planner";
import { useState } from "react";
import {
  MapPin,
  Sunrise,
  Sunset,
  Search,
  ArrowRight,
  RefreshCw,
  CalendarDays,
} from "lucide-react";
import { useForecast } from "./useForecast";
import { Conditions, Icon } from "./Conditions";
import { Timeline } from "./Timeline";
import { Planner } from "./Planner";
import {
  defaults,
  clock,
  chance,
  temp,
  dateLabel,
  dayLabel,
  selectedDay,
  rank,
  isStale,
  focusOffset,
} from "@/lib/planner";
export function WeatherDashboard({ initialCity }: { initialCity: string }) {
  const {
    data,
    busy,
    error,
    local,
    today,
    tick,
    selected,
    setSelected,
    query,
    setQuery,
    matches,
    setMatches,
    retry,
    load,
  } = useForecast(initialCity);
  const [imperial, setImperial] = useState(false),
    [limits, update] = useState(defaults),
    [pick, setPick] = useState(""),
    [page, setPage] = useState<{
      date: string;
      first: string;
      signature: string;
    } | null>(null);
  const d = data && selectedDay(data.days, selected, today);
  const stale =
    data && (isStale(tick, data.now.epoch) || data.days[0].date !== today);
  const hours =
    data && d
      ? data.hours.filter(
          (h) => h.time.startsWith(d.date) && h.epoch + 3600000 > tick,
        )
      : [];
  const [distinct, setDistinct] = useState(false);
  const ranked = d && !stale ? rank(hours, d, tick, limits) : [];
  const slots = distinct ? separateSlots(ranked) : ranked;
  const active = Math.max(
      0,
      slots.slice(0, 3).findIndex((s) => s.start === pick),
    ),
    slot = slots[active];
  const signature = slot?.start || "";
  const manual =
    page && page.date === d?.date && signature === page.signature
      ? hours.findIndex((h) => h.time === page.first)
      : -1;
  const offset = manual < 0 ? focusOffset(hours, slot) : manual;
  const label = d ? dayLabel(d.date, today) : "";
  const reason = stale
    ? "Refresh to get a current forecast."
    : !d?.rise || !d.set
      ? "Daylight times are unavailable."
      : limits.from + limits.duration > limits.until
        ? "The selected hours are shorter than this activity."
        : !hours.length
          ? "No forecast hours remain for this day."
          : "";
  return (
    <main>
      <header>
        <div className="brand">
          <Sunrise size={32} />
          Daylight
        </div>
        <div className="search">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void load({ query: query.trim() }, "search");
            }}
          >
            <Search size={19} />
            <input
              type="search"
              placeholder="Search for a city"
              aria-label="City name"
              maxLength={100}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setMatches([]);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setMatches([]);
              }}
              disabled={busy}
            />
            <button type="submit" disabled={busy} aria-label="Search">
              <ArrowRight size={19} />
            </button>
          </form>
          {matches.length > 0 && (
            <div className="results">
              <div>
                Choose a location{" "}
                <button type="button" onClick={() => setMatches([])}>
                  Close
                </button>
              </div>
              {matches.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => {
                    setPage(null);
                    setPick("");
                    void load({ query: query.trim(), id: p.id }, "choose");
                  }}
                >
                  {[p.name, p.admin1, p.country].filter(Boolean).join(", ")}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="units">
          {["°C", "°F"].map((x, i) => (
            <button
              type="button"
              key={x}
              aria-pressed={!!i === imperial}
              onClick={() => setImperial(!!i)}
            >
              {x}
            </button>
          ))}
        </div>
      </header>
      {busy && !data && (
        <output className="waiting">
          Checking daylight hours and weather conditions…
        </output>
      )}
      {error && (
        <div role="alert">
          {error} {data ? "Previous forecast still shown. " : ""}
          {!data && (
            <button type="button" onClick={retry}>
              Retry saved location
            </button>
          )}{" "}
          <button
            type="button"
            onClick={() => load({ query: initialCity }, "choose")}
          >
            Load Harare
          </button>
        </div>
      )}
      {data && (
        <>
          <div className="location">
            <div>
              <h1>
                <MapPin size={24} />
                {data.place.name}
                <span>
                  {data.place.admin1 &&
                  !data.place.admin1.startsWith(data.place.name)
                    ? data.place.admin1 + ", "
                    : ""}
                  {data.place.country}
                </span>
              </h1>
              <p>
                {dateLabel(today, true)} · {clock(local)} local time · Forecast
                for{" "}
                {data.now.time.slice(0, 10) !== today
                  ? data.now.time.slice(0, 10) + " "
                  : ""}
                {clock(data.now.time)}
              </p>
            </div>
            <button
              type="button"
              className="refresh"
              onClick={() => retry()}
              disabled={busy}
            >
              <RefreshCw size={16} />
              {busy ? "Checking…" : "Refresh"}
            </button>
          </div>
          {stale && (
            <div role="alert">
              Outdated forecast. Planning is paused until fresh data arrives.
            </div>
          )}
          {d && (
            <div className="grid">
              <Conditions data={data} imperial={imperial} />
              <Planner
                distinct={distinct}
                toggle={() => {
                  setDistinct(!distinct);
                  setPick("");
                  setPage(null);
                }}
                dates={data.days
                  .filter((x) => x.date >= today)
                  .map((x) => x.date)}
                currentDate={d.date}
                changeDay={(date) => {
                  setSelected(date);
                  setPage(null);
                  setPick("");
                }}
                limits={limits}
                setLimits={(v) => {
                  update(v);
                  setPage(null);
                  setPick("");
                }}
                slots={slots}
                day={label}
                reason={reason}
                imperial={imperial}
                active={active}
                choose={(n) => {
                  setPage(null);
                  setPick(slots[n].start);
                }}
              />
              <Timeline
                week={data.hours}
                hours={hours}
                slot={slot}
                imperial={imperial}
                offset={offset}
                label={label}
                move={(n) =>
                  setPage({ date: d.date, first: hours[n].time, signature })
                }
              />
              <section className="box week">
                <h2>
                  <CalendarDays size={20} />
                  7-day forecast
                </h2>
                {data.days
                  .filter((day) => day.date >= today)
                  .map((day) => (
                    <button
                      type="button"
                      key={day.date}
                      aria-pressed={d.date === day.date}
                      onClick={() => {
                        setSelected(day.date);
                        setPick("");
                        setPage(null);
                      }}
                    >
                      <span>
                        {day.date === today
                          ? "Today"
                          : dateLabel(day.date).slice(0, 3)}
                        <small>
                          {day.date.slice(8)}/{day.date.slice(5, 7)}
                        </small>
                      </span>
                      <Icon code={day.code} />
                      <small className="rain">
                        <span className="sr">Peak precipitation </span>
                        {chance(day.rain)}
                      </small>
                      <span className="range">
                        {temp(day.low, imperial)}{" "}
                        <b>{temp(day.high, imperial)}</b>
                      </span>
                    </button>
                  ))}
                <div className="sun">
                  <span>
                    <Sunrise size={18} />
                    Rise {clock(d.rise)}
                  </span>
                  <span>
                    <Sunset size={18} />
                    Set {clock(d.set)}
                  </span>
                </div>
              </section>
            </div>
          )}
          <details className="explain">
            <summary>How Daylight ranks the forecast</summary>Each block must
            fit between sunrise and sunset and within your limits. The planner
            skips incomplete hours, clock changes and forecast thunderstorms. It
            compares the highest hourly precipitation chance, then peak wind,
            then the earliest start. Percentages are hourly values, never added
            together. A lower chance still allows rain. Check local warnings
            before outdoor work.
          </details>
          <footer>
            Forecast by <a href="https://open-meteo.com/">Open-Meteo</a> ·{" "}
            {data.zone} · Daily percentages show peak hourly precipitation
            chance.
          </footer>
        </>
      )}
    </main>
  );
}
