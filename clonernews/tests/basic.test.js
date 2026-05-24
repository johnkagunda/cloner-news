import test from "node:test";
import assert from "node:assert/strict";

import { Cache } from "../js/api/cache.js";
import { timeAgo } from "../js/utils/time.js";

test("Cache: set/get/TTL expiry", async () => {
  const c = new Cache(50);
  c.set("k", { a: 1 });
  assert.deepEqual(c.get("k"), { a: 1 });
  await new Promise((r) => setTimeout(r, 70));
  assert.equal(c.get("k"), null);
});

test("timeAgo: basic formatting", () => {
  const now = Math.floor(Date.now() / 1000);
  assert.ok(timeAgo(now) === "just now" || timeAgo(now).includes("ago"));
});

