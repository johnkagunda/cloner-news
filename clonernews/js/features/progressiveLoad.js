export function initProgressiveLoad({
  sentinel,
  root,
  onLoadMore,
  isLoading,
  hasMore,
} ) {
  if (!sentinel) return { disconnect() {} };

  if (!("IntersectionObserver" in window)) {
    // Fallback: do nothing; app should show Load more button.
    return { disconnect() {} };
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting) return;
      if (isLoading?.()) return;
      if (!hasMore?.()) return;
      onLoadMore?.();
    },
    {
      root: root || null,
      rootMargin: "800px 0px",
      threshold: 0.01,
    }
  );

  observer.observe(sentinel);

  return {
    disconnect() {
      observer.disconnect();
    },
  };
}

