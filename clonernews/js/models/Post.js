function normalizeStory(item) {
  return {
    id: item.id,
    type: "story",
    title: item.title ?? "(untitled)",
    score: item.score ?? 0,
    url: item.url ?? "",
    by: item.by ?? "unknown",
    time: item.time ?? null,
    descendants: item.descendants ?? 0,
    text: item.text ?? "",
  };
}

function normalizeJob(item) {
  return {
    id: item.id,
    type: "job",
    title: item.title ?? "(untitled)",
    score: item.score ?? 0,
    url: item.url ?? "",
    by: item.by ?? "unknown",
    time: item.time ?? null,
    descendants: 0,
    text: item.text ?? "",
  };
}

function normalizePoll(item) {
  const opts = Array.isArray(item.parts) ? item.parts : item.parts || [];
  return {
    id: item.id,
    type: "poll",
    title: item.title ?? "(untitled)",
    score: item.score ?? 0,
    url: item.url ?? "",
    by: item.by ?? "unknown",
    time: item.time ?? null,
    descendants: 0,
    text: item.text ?? "",
    options: opts,
  };
}

export function normalizePost(item) {
  if (!item || typeof item !== "object") return null;
  if (item.type === "story") return normalizeStory(item);
  if (item.type === "job") return normalizeJob(item);
  if (item.type === "poll") return normalizePoll(item);
  // Fallback for known API shapes.
  return {
    id: item.id,
    type: item.type ?? "unknown",
    title: item.title ?? "(untitled)",
    score: item.score ?? 0,
    url: item.url ?? "",
    by: item.by ?? "unknown",
    time: item.time ?? null,
    descendants: item.descendants ?? 0,
    text: item.text ?? "",
    options: item.parts ?? [],
    kids: item.kids ?? [],
  };
}

