import { el } from "../utils/dom.js";
import { timeAgo } from "../utils/time.js";

function badgeFor(post) {
  if (!post) return el("span", { class: "hn-badge", text: "Unknown" });
  const base = { class: "hn-badge" };
  if (post.type === "story") return el("span", { ...base, class: "hn-badge hn-badge--story", text: "Story" });
  if (post.type === "job") return el("span", { ...base, class: "hn-badge hn-badge--job", text: "Job" });
  if (post.type === "poll") return el("span", { ...base, text: "Poll" });
  return el("span", { ...base, text: String(post.type ?? "Unknown") });
}

function safeTextToHtml(text) {
  // Hacker News returns HTML; keep as-is.
  return text || "";
}

export function renderPost(post) {
  const titleEl = el(
    "h2",
    { class: "hn-post__title" },
    [
      post.url
        ? el("a", { class: "hn-post__link", href: post.url, target: "_blank", rel: "noopener" }, [el("span", { text: post.title })])
        : el("span", { text: post.title }),
    ]
  );

  const meta = [];
  if (typeof post.score === "number") meta.push(`${post.score} points`);
  if (post.by) meta.push(`by ${post.by}`);
  if (post.time) meta.push(timeAgo(post.time));

  const metaEl = el("div", { class: "hn-post__meta", text: "" }, [
    el("span", { text: meta.join(" • ") }),
  ]);

  const actions = el("div", { class: "hn-post__actions" }, [
    el(
      "button",
      {
        class: "hn-toggle",
        type: "button",
        "aria-expanded": "false",
      },
      [el("span", { text: "View comments" })]
    ),
  ]);

  const card = el("article", { class: "hn-card hn-post", dataset: { postId: post.id } }, [
    el("div", { class: "hn-card__top" }, [
      el("div", { class: "hn-post" }, [badgeFor(post), titleEl, metaEl]),
      badgeFor(post),
    ]),
    actions,
  ]);

  // Normalize layout: include badge once.
  card.querySelector(".hn-card__top").lastElementChild?.remove();

  const commentsSlot = el("div", { class: "hn-comments", hidden: true, dataset: { commentsSlot: post.id } });
  card.append(commentsSlot);

  return { node: card, commentsSlot };
}

export function renderJobText(post) {
  const container = el("div", { class: "hn-comment__text" });
  container.innerHTML = safeTextToHtml(post.text);
  return container;
}

