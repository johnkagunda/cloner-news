import { CONFIG } from "../utils/config.js";

//  centralized API endpoint definitions
export const ENDPOINTS = Object.freeze({
  TOP_STORIES: `${CONFIG.API_BASE}/topstories.json`,
  NEW_STORIES: `${CONFIG.API_BASE}/newstories.json`,
  JOB_STORIES: `${CONFIG.API_BASE}/jobstories.json`,

  ITEM: (id) => `${CONFIG.API_BASE}/item/${id}.json`,
  UPDATES: `${CONFIG.API_BASE}/updates.json`,
});

export function getFeedEndpoint(type) {
  const normalized = type.toUpperCase();
  const key = `${normalized}_STORIES`;
  if (!ENDPOINTS[key]) throw new Error(`Unsupported feed type: "${type}"`);
  return ENDPOINTS[key];
}
