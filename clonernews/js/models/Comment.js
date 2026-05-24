export function normalizeComment(item) {
  if (!item || typeof item !== "object") return null;
  return {
    id: item.id,
    type: "comment",
    by: item.by ?? "unknown",
    time: item.time ?? null,
    text: item.text ?? "",
    parent: item.parent ?? null,
    kids: Array.isArray(item.kids) ? item.kids : [],
  };
}

// Build a parent->children map from a flat list of comments.
export function buildCommentTree(comments) {
  const byId = new Map();
  const childrenByParent = new Map();

  for (const c of comments) {
    byId.set(c.id, c);
    const p = c.parent;
    if (p == null) continue;
    if (!childrenByParent.has(p)) childrenByParent.set(p, []);
    childrenByParent.get(p).push(c);
  }

  // Sort newest->oldest within each parent.
  // Tie-break by id desc so ordering is stable when time is missing/equal.
  for (const [, arr] of childrenByParent.entries()) {
    arr.sort((a, b) => {
      const dt = (b.time ?? 0) - (a.time ?? 0);
      if (dt !== 0) return dt;
      return (b.id ?? 0) - (a.id ?? 0);
    });
  }

  return { byId, childrenByParent };
}


