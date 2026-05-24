// Minimal in-browser store.
export const store = {
  feedType: "top",
  feedIds: [],
  feedItemsById: new Map(),
  commentsByPostId: new Map(),
  pendingFeed: null,

  setFeedType(type) {
    this.feedType = type;
  },

  setFeedIds(ids) {
    this.feedIds = Array.isArray(ids) ? ids : [];
  },

  mergeNewIdsAtTop(newIds) {
    if (!Array.isArray(newIds) || newIds.length === 0) return;
    const set = new Set(this.feedIds);
    const additions = [];
    for (const id of newIds) {
      if (!set.has(id)) {
        additions.push(id);
        set.add(id);
      }
    }
    // Prepend newest-first.
    this.feedIds = [...additions, ...this.feedIds];
  },

  upsertItem(item) {
    if (!item || typeof item.id !== "number") return;
    this.feedItemsById.set(item.id, item);
  },

  getItem(id) {
    return this.feedItemsById.get(id) || null;
  },
};

