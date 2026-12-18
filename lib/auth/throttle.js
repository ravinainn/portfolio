// Small in-memory limiter keyed by string (per server instance).
// Each call to hit() counts one attempt; returns true when the limit is exceeded.
export function createThrottle({ max, windowMs }) {
  const entries = new Map();
  return {
    hit(key) {
      const now = Date.now();
      const entry = entries.get(key);
      if (!entry || now - entry.first > windowMs) {
        entries.set(key, { count: 1, first: now });
        return false;
      }
      entry.count += 1;
      return entry.count > max;
    },
  };
}

export function clientIp(request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
