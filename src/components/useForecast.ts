import { useEffect, useCallback, useRef, useState } from "react";
import { localTime, type Report, type Location } from "../lib/planner";
import { report as directForecast } from "../lib/openMeteo";
import { boundedCache } from "../lib/cache";
import { isStale } from "../lib/planner";
const direct = boundedCache<Report>(
  300000,
  8,
  (r, now) =>
    !isStale(now, r.now.epoch) &&
    localTime(now, r.zone).slice(0, 10) === r.days[0].date,
);
type Target = { query: string; id?: number };
export function useForecast(initialCity: string) {
  const [data, setData] = useState<Report | null>(null),
    [busy, setBusy] = useState(true),
    [error, setError] = useState("");
  const [matches, setMatches] = useState<Location[]>([]),
    [query, setQuery] = useState("");
  const [tick, setTick] = useState(0),
    [selected, setSelected] = useState("");
  const current = useRef<Target>({ query: initialCity }),
    running = useRef<AbortController | null>(null),
    last = useRef(0);
  const load = useCallback(
    async (
      target: Target,
      mode: "manual" | "refresh" | "search" | "choose" = "refresh",
    ) => {
      running.current?.abort();
      const request = new AbortController();
      running.current = request;
      setBusy(true);
      setError("");
      if (mode !== "refresh") setMatches([]);
      try {
        const params = new URLSearchParams({ city: target.query });
        if (mode === "manual") params.set("fresh", "1");
        if (target.id) params.set("id", String(target.id));
        if (mode === "search") params.set("search", "1");
        const res = await fetch("/api/weather?" + params, {
          signal: request.signal,
          cache: "no-store",
        });
        const body = await res.json();
        if (request.signal.aborted) return;
        const fallback = res.status === 502 && body.place && mode !== "search";
        if (!res.ok && !fallback) throw Error(body.error || "Request failed.");
        if (mode === "search") {
          setMatches(body.matches);
          return;
        }
        const report: Report =
          fallback || body.source === "browser"
            ? await direct(
                String(body.place.id),
                () => directForecast(body.place),
                mode === "manual",
              )
            : body.weather;
        if (request.signal.aborted) return;
        current.current = { ...target, id: report.place.id };
        const now = Date.now();
        last.current = now;
        setTick(now);
        setData(report);
        if (mode === "choose") {
          setSelected("");
          setQuery("");
        }
        try {
          localStorage.setItem(
            "daylight.place",
            JSON.stringify(current.current),
          );
        } catch {
          /* private browsing */
        }
      } catch (e) {
        if (!request.signal.aborted)
          setError(
            e instanceof Error && e.name === "Error"
              ? e.message
              : "Unable to reach the forecast.",
          );
      } finally {
        if (!request.signal.aborted) {
          setBusy(false);
          running.current = null;
        }
      }
    },
    [],
  );
  const refresh = useCallback(() => load(current.current), [load]);
  useEffect(() => {
    let target: Target = { query: initialCity };
    try {
      const saved = JSON.parse(
        localStorage.getItem("daylight.place") || "null",
      );
      if (typeof saved?.query === "string") target = saved;
    } catch {}
    current.current = target;
    last.current = Date.now();
    void load(target);
    function update() {
      const now = Date.now();
      setTick(now);
      if (
        document.visibilityState === "visible" &&
        !running.current &&
        now - last.current >= 600000
      ) {
        last.current = now;
        void refresh();
      }
    }
    function visible() {
      if (document.visibilityState === "visible") {
        setTick(Date.now());
        if (!running.current) void refresh();
      }
    }
    document.addEventListener("visibilitychange", visible);
    const timer = setInterval(update, 15000);
    return () => {
      running.current?.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [initialCity, load, refresh]);
  const local = data ? localTime(tick, data.zone) : "",
    today = local.slice(0, 10);
  useEffect(() => {
    if (
      !data ||
      !today ||
      today === data.days[0].date ||
      Date.now() - last.current < 15000 ||
      running.current
    )
      return;
    last.current = Date.now();
    void refresh();
  }, [data, today, refresh]);
  return {
    retry: () => load(current.current, "manual"),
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
    refresh,
    load,
  };
}
