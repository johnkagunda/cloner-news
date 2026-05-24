import { el } from "../utils/dom.js";
import { timeAgo } from "../utils/time.js";

export function renderComment(comment, { depth = 0 } = {}) {
  const card = el("div", { class: "hn-comment" }, []);
  card.style.marginLeft = `${Math.min(depth * 14, 42)}px`;

  const header = el("div", { class: "hn-comment__header" }, [
    el("span", { class: "hn-comment__author", text: comment.by ? `@${comment.by}` : "@unknown" }),
    el("span", { text: comment.time ? timeAgo(comment.time) : "" }),
  ]);

  const text = el("div", { class: "hn-comment__text" });
  text.innerHTML = comment.text || "";

  card.append(header);
  card.append(text);
  return card;
}

export function renderCommentsList({ comments, childrenByParent, rootPostId, container }) {
  container.replaceChildren();

  // Root association: HN comments are usually kids of story id.
  const roots = childrenByParent.get(rootPostId) || [];
  if (!roots.length) {
    container.hidden = false;
    container.append(el("p", { text: "No comments yet." }));
    return;
  }

  const frag = document.createDocumentFragment();

  const walk = (parentId, depth) => {
    const arr = childrenByParent.get(parentId) || [];
    for (const c of arr) {
      frag.append(renderComment(c, { depth }));
      // In HN data, comment's children are identified by comment.id via `parent`.
      if (c.id != null) walk(c.id, depth + 1);
    }
  };

  // Root comments are children whose `parent` equals the story/job/poll id.
  walk(rootPostId, 0);

  container.append(frag);
  container.hidden = false;
}

