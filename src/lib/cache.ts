export function boundedCache<T>(
  ttl: number,
  capacity: number,
  usable: (value: T, now: number) => boolean = () => true,
) {
  const saved = new Map<string, { value: T; expires: number }>();
  const pending = new Map<string, Promise<T>>();
  return async (key: string, load: () => Promise<T>, fresh = false) => {
    const inflight = pending.get(key);
    if (inflight) return inflight;
    const entry = saved.get(key),
      now = Date.now();
    if (!fresh && entry && entry.expires > now && usable(entry.value, now))
      return entry.value;
    saved.delete(key);
    const work = Promise.resolve()
      .then(load)
      .then((value) => {
        const time = Date.now();
        if (usable(value, time)) {
          if (saved.size >= capacity) {
            const oldest = saved.keys().next();
            if (!oldest.done) saved.delete(oldest.value);
          }
          saved.set(key, { value, expires: time + ttl });
        }
        return value;
      })
      .finally(() => pending.delete(key));
    pending.set(key, work);
    return work;
  };
}
