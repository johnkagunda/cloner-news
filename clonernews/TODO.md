# TODO - Hacker News Reader (HN API)

## Planned changes (approved)
- [ ] Fix comment ordering robustness (newest→oldest; stable fallback)
- [ ] Reduce duplicate comment fetching during expand (fetch each comment once; reuse payloads)
- [x] Improve Live Data “View updates” merge (preserve scroll; still partial rerender)

- [ ] Add loading/error UI for comment expansion
- [ ] (Optional) Add concurrency limiter for batch fetching

## Notes
- Keep feed progressive loading (IntersectionObserver + Load more) and do not load all posts at once.
- Respect API: rely on cache + in-flight de-dupe; throttle scroll triggers if needed.

