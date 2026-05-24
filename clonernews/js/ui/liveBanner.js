import { el } from "../utils/dom.js";

export function initLiveBanner({ getUpdatesPendingCount, onViewUpdates }) {
  const banner = document.getElementById("live-banner");
  const text = document.getElementById("live-banner-text");
  const action = document.getElementById("live-banner-action");

  if (!banner || !text || !action) {
    return {
      show: () => {},
      hide: () => {},
      setCount: () => {},
      refresh: () => {},
    };
  }

  const state = { pending: 0 };

  action.addEventListener("click", () => {
    onViewUpdates?.();
  });

  function setCount(n) {
    state.pending = n;
    if (n <= 0) {
      banner.hidden = true;
      text.textContent = "";
      return;
    }
    banner.hidden = false;
    text.textContent = `${n} new update${n === 1 ? "" : "s"} available`;
  }

  function refresh() {
    const n = getUpdatesPendingCount?.() ?? state.pending;
    setCount(n);
  }

  function show() {
    refresh();
  }

  function hide() {
    banner.hidden = true;
    text.textContent = "";
    state.pending = 0;
  }

  return { setCount, refresh, show, hide };
}

