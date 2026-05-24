import { client } from "./api/client.js";
import { normalizePost } from "./models/Post.js";
import { normalizeComment, buildCommentTree } from "./models/Comment.js";
import { store } from "./state/store.js";
import { el, qs, clear } from "./utils/dom.js";
import { renderPost } from "./ui/renderPost.js";
import { renderCommentsList } from "./ui/renderComments.js";
import { initProgressiveLoad } from "./features/progressiveLoad.js";
import { initLiveUpdates } from "./features/liveUpdates.js";
import { initLiveBanner } from "./ui/liveBanner.js";

const feedEl = qs("#feed");
const loadingEl = qs("#loading");
const emptyEl = qs("#empty");
const loadMoreBtn = qs("#load-more");
const endEl = qs("#end");
const tabs = Array.from(document.querySelectorAll(".hn-tab"));

let visibleCount = 0;
const BATCH = 20;
let loading = false;
let hasMore = true;
let pendingNewIds = [];

function setLoading(isLoading) {
  loading = isLoading;
  if (loadingEl) loadingEl.hidden = !isLoading;
}

function setHasMore(v) {
  hasMore = v;
  if (loadMoreBtn) loadMoreBtn.hidden = !v;
  if (endEl) endEl.hidden = v;
}

function setActiveTab(type) {
  for (const btn of tabs) {
    const pressed = btn.dataset.feed === type;
    btn.setAttribute("aria-pressed", pressed ? "true" : "false");
  }
}

async function loadFeedIds(type) {
  const data = await client.fetchFeed(type);
  // topstories/newstories/jobstories endpoints return array of IDs.
  store.setFeedIds(Array.isArray(data) ? data : []);
  visibleCount = 0;
}

async function ensureItem(id) {
  const raw = await client.fetchItem(id);
  const normalized = normalizePost(raw);
  store.upsertItem(normalized);
  return normalized;
}

async function renderNextBatch() {
  if (!hasMore || loading) return;
  setLoading(true);

  try {
    const ids = store.feedIds;
    if (!ids?.length) {
      setHasMore(false);
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    const nextEnd = Math.min(ids.length, visibleCount + BATCH);
    const batchIds = ids.slice(visibleCount, nextEnd);

    const frag = document.createDocumentFragment();

    const items = await Promise.all(batchIds.map((id) => ensureItem(id)));

    for (const post of items) {
      if (!post) continue;
      const { node, commentsSlot } = renderPost(post);

      const toggleBtn = node.querySelector("button.hn-toggle");
      toggleBtn.addEventListener("click", async () => {
        const expanded = toggleBtn.getAttribute("aria-expanded") === "true";
        const newExpanded = !expanded;
        toggleBtn.setAttribute("aria-expanded", newExpanded ? "true" : "false");
        if (!newExpanded) {
          commentsSlot.hidden = true;
          return;
        }

        if (!commentsSlot.dataset.loaded) {
          toggleBtn.disabled = true;
          commentsSlot.hidden = false;
          commentsSlot.dataset.loading = "true";
          commentsSlot.replaceChildren(el("p", { text: "Loading comments…" }));

          try {
            const raw = await client.fetchItem(post.id);
            const kids = Array.isArray(raw?.kids) ? raw.kids : [];
            if (!kids.length) {
              commentsSlot.dataset.loaded = "true";
              commentsSlot.replaceChildren(el("p", { text: "No comments yet." }));
              commentsSlot.dataset.loading = "false";
              return;
            }

            // Fetch all descendants once, reusing fetched payloads to normalize without re-fetching.
            const allIds = new Set();
            const queue = [...kids];
            const fetchedById = new Map();

            while (queue.length) {
              const cid = queue.shift();
              if (allIds.has(cid)) continue;
              allIds.add(cid);

              const c = await client.fetchItem(cid);
              fetchedById.set(cid, c);

              const childKids = Array.isArray(c?.kids) ? c.kids : [];
              for (const k of childKids) queue.push(k);
            }

            const flat = [];
            for (const cid of allIds) {
              const c = fetchedById.get(cid);
              const norm = normalizeComment(c);
              if (norm) flat.push(norm);
            }

            const tree = buildCommentTree(flat);
            renderCommentsList({
              comments: flat,
              childrenByParent: tree.childrenByParent,
              rootPostId: post.id,
              container: commentsSlot,
            });
            commentsSlot.dataset.loaded = "true";
            commentsSlot.dataset.loading = "false";
          } catch (e) {
            commentsSlot.replaceChildren(
              el("p", { text: "Failed to load comments." }),
              el("button", {
                class: "hn-btn",
                type: "button",
              },
              [el("span", { text: "Retry" })])
            );

            const retryBtn = commentsSlot.querySelector("button.hn-btn");
            retryBtn?.addEventListener("click", async () => {
              delete commentsSlot.dataset.loaded;
              delete commentsSlot.dataset.loading;
              toggleBtn.click();
            });
          } finally {
            toggleBtn.disabled = false;
          }
        }

      });

      frag.append(node);
    }

    feedEl.append(frag);
    visibleCount = nextEnd;

    if (visibleCount >= ids.length) setHasMore(false);

    if (emptyEl) emptyEl.hidden = true;
  } finally {
    setLoading(false);
  }
}

function resetAndLoad({ type }) {
  clear(feedEl);
  if (emptyEl) emptyEl.hidden = true;
  if (endEl) endEl.hidden = true;
  setHasMore(true);
}

async function startFeed(type) {
  store.setFeedType(type);
  setActiveTab(type);
  resetAndLoad({ type });

  await loadFeedIds(type);
  await renderNextBatch();
}

loadMoreBtn?.addEventListener("click", async () => {
  await renderNextBatch();
});

for (const btn of tabs) {
  btn.addEventListener("click", async () => {
    const type = btn.dataset.feed;
    await startFeed(type);
  });
}

// Sentinel for IntersectionObserver
const sentinel = el("div", { id: "sentinel", style: "height:1px" });
feedEl.after(sentinel);

initProgressiveLoad({
  sentinel,
  onLoadMore: () => renderNextBatch(),
  isLoading: () => loading,
  hasMore: () => hasMore,
});

const liveBanner = initLiveBanner({
  getUpdatesPendingCount: () => pendingNewIds.length,
  onViewUpdates: async () => {
    // Merge IDs into feed and reset rendering position.
    if (!pendingNewIds.length) return;
    store.mergeNewIdsAtTop(pendingNewIds);
    pendingNewIds = [];
    liveBanner.hide?.();

    // Merge IDs into feed while preserving already-rendered cards as much as possible.
    // Since current implementation is simple, we do a partial rerender at the top only.
    // We clear the feed container and render from scratch, but keep the scroll position.
    const prevScroll = window.scrollY;
    clear(feedEl);
    visibleCount = 0;
    setHasMore(true);
    await renderNextBatch();
    window.scrollTo(0, prevScroll);
  },
});


initLiveUpdates({
  client,
  pollEveryMs: 5000,
  onNewIds: (ids) => {
    pendingNewIds = ids;
    liveBanner.setCount?.(pendingNewIds.length);
  },
  isEnabled: () => true,
}).start();

// Start app
await startFeed("top");

