// Analytics events (Umami). Does nothing when Umami is not loaded, so the
// site works the same without analytics.
type Umami = { track: (name: string, data?: Record<string, string | number>) => void };

export function track(name: string, data?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  const u = (window as unknown as { umami?: Umami }).umami;
  try {
    u?.track(name, data);
  } catch {
    // analytics must never break the page
  }
}
