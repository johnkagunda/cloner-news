import { throttle } from "../utils/throttle.js";

export function initLiveUpdates({
  client,
  pollEveryMs = 5000,
  onNewIds,
  isEnabled = () => true,
}) {
  let timer = null;
  let lastSeen = new Set();

  async function poll() {
    if (!isEnabled()) return;
    try {
      const updates = await client.fetchUpdates();
      // updates.json shape: { items: [ids...], ... }
      const ids = Array.isArray(updates?.items) ? updates.items : [];

      const newOnes = [];
      for (const id of ids) {
        if (!lastSeen.has(id)) newOnes.push(id);
      }

      for (const id of ids) lastSeen.add(id);

      if (newOnes.length) onNewIds?.(newOnes);
    } catch {
      // Silently ignore in production.
    }
  }

  const throttledPoll = throttle(poll, 1000);

  function start() {
    if (timer) return;
    timer = setInterval(throttledPoll, pollEveryMs);
    throttledPoll();
  }

  function stop() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
  }

  return { start, stop };
}

