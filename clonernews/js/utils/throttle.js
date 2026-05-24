export function throttle(fn, waitMs) {
  let last = 0;
  let timeout = null;

  return (...args) => {
    const now = Date.now();
    const remaining = waitMs - (now - last);

    if (remaining <= 0) {
      if (timeout) clearTimeout(timeout);
      timeout = null;
      last = now;
      fn(...args);
      return;
    }

    if (!timeout) {
      timeout = setTimeout(() => {
        timeout = null;
        last = Date.now();
        fn(...args);
      }, remaining);
    }
  };
}

