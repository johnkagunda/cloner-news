export const CONFIG = Object.freeze({
  API_BASE: "https://hacker-news.firebaseio.com/v0",

  CACHE_TTL_MS: 5 * 60 * 1000,

  FEED_CACHE_TTL_MS: 2 * 60 * 1000,

  MAX_RETRIES: 3,

  RETRY_BASE_DELAY_MS: 1000,

  BATCH_SIZE: 20,
});
