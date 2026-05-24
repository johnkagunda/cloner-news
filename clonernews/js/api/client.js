import { CONFIG } from "../utils/config.js";
import { ENDPOINTS, getFeedEndpoint } from "./endpoints.js";
import { Cache } from "./cache.js";

// Shared cache and in-flight request tracker
const cache = new Cache(CONFIG.CACHE_TTL_MS);
const pendingRequests = new Map();

async function fetchWithRetry(url, attempts = 0) {
  try {
    const response = await fetch(url);

    if (response.status >= 400 && response.status < 500) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    if (!response.ok && attempts >= CONFIG.MAX_RETRIES) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    if (attempts >= CONFIG.MAX_RETRIES) {
      throw error;
    }
  }

  const delay =
    CONFIG.RETRY_BASE_DELAY_MS *
    Math.pow(2, attempts) *
    (0.8 + Math.random() * 0.4);
  console.warn(
    `[API] Retry ${attempts + 1}/${CONFIG.MAX_RETRIES} for ${url} in ${Math.round(delay)}ms`,
  );
  await new Promise((resolve) => setTimeout(resolve, delay));

  return fetchWithRetry(url, attempts + 1);
}

async function fetchItem(id) {
  const cacheKey = `item:${id}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  const requestPromise = fetchWithRetry(ENDPOINTS.ITEM(id))
    .then((data) => {
      cache.set(cacheKey, data);
      pendingRequests.delete(cacheKey);
      return data;
    })
    .catch((error) => {
      pendingRequests.delete(cacheKey);
      throw error;
    });

  pendingRequests.set(cacheKey, requestPromise);
  return requestPromise;
}

async function fetchFeed(type = "top") {
  const endpoint = getFeedEndpoint(type);
  const cacheKey = `feed:${type.toUpperCase()}`;

  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const data = await fetchWithRetry(endpoint);
  cache.set(cacheKey, data, CONFIG.FEED_CACHE_TTL_MS);
  return data;
}

async function fetchUpdates() {
  return fetchWithRetry(ENDPOINTS.UPDATES);
}

// Public API client interface, all methods return raw API shapes, normalization happens downstream
export const client = Object.freeze({
  fetchItem,
  fetchFeed,
  fetchUpdates,
  cache,
  getPendingCount: () => pendingRequests.size,
});
