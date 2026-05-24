# Hacker News Reader

A clean, responsive, production-grade reader for the Hacker News API. Built with plain JavaScript — zero frameworks, zero bloat, zero compromises.

**Team**: John Mwangi (@johnkagunda0) • Samuel Thuku (@sathuku) • Phil Aturo (@phaturo)

## Overview

Minimal Hacker News client that fetches and renders Stories, Jobs, and Polls; displays comments with proper parent association; orders all content newest to oldest; loads content progressively via scroll or "Load more"; notifies users of live updates every ≤5 seconds; and caches responses to respect the API. Built on principles of plain JavaScript only, modular architecture, accessibility, API-friendly behavior, and no hardcoded data, placeholder icons, or decorative emojis.

## Tech Stack

Vanilla JavaScript (ES2020+), Fetch API for HTTP requests, semantic HTML and CSS without frameworks, localStorage for client-side caching. No build step, no dependencies, no transpilation. Works in any modern browser.

## Project Structure

```
hackernews-reader/
├── README.md
├── LICENSE
├── index.html
├── css/
│ ├── base.css
│ ├── layout.css
│ └── components.css
├── js/
│ ├── main.js
│ ├── api/
│ │ ├── client.js
│ │ ├── cache.js
│ │ └── endpoints.js
│ ├── models/
│ │ ├── Post.js
│ │ └── Comment.js
│ ├── state/
│ │ └── store.js
│ ├── ui/
│ │ ├── renderPost.js
│ │ ├── renderComments.js
│ │ └── liveBanner.js
│ ├── features/
│ │ ├── progressiveLoad.js
│ │ └── liveUpdates.js
│ └── utils/
│ ├── time.js
│ ├── dom.js
│ └── throttle.js
└── tests/
└── basic.test.js

```

## Getting Started

Clone the repository and serve the root directory with any static server:

```
git clone https://github.com/your-org/hackernews-reader.git
cd hackernews-reader
npx live-server --port=8000 / npx http-server-p 8000

```

Open http://localhost:8000 in a modern browser.

## API Integration

Uses the official Hacker News API (https://github.com/HackerNews/API):

- Feed lists: /v0/topstories.json, /v0/newstories.json, /v0/jobstories.json
- Item details: /v0/item/:id.json (stories, jobs, polls, comments)
- Live updates: /v0/updates.json

Client-side rules: cache item payloads by ID with 5-minute TTL; deduplicate in-flight requests for the same ID; throttle scroll and live-poll events; retry failed requests with exponential backoff; never overload the API.

## Features

Posts: Render Story (title, score, url, author, time, comment count), Job (title, author, time, text/url), and Poll (title, author, time, options with scores). Each post displays a type badge for quick scanning. All posts ordered newest to oldest.

Comments: Fetch on-demand when a post is expanded. Display with correct parent association. Order newest to oldest. Optional nested reply support can be added later without breaking the core.

Progressive Loading: Use IntersectionObserver to trigger batch loading when the user nears the bottom. Provide a "Load more" button as fallback. Handle loading, error, and empty states gracefully.

Live Updates: Poll /v0/updates.json every 5 seconds. Show a non-intrusive banner when new item IDs are detected. Provide a one-click action to merge new items into the feed without losing scroll position.

## Team Assignment

Six logical sections assigned to three collaborators (two sections each):

Phil Aturo (@phaturo): js/api/ + js/models/ — API client with caching and deduplication, data normalization for Story/Job/Poll/Comment, minimal observable state management.

John Mwangi (@johnkagunda0): js/ui/ + css/ + index.html — Polymorphic post renderer, comment list renderer, live banner component, responsive accessible styles, semantic base markup.

Samuel Thuku (@sathuku): js/features/ + js/utils/ + tests/ — Progressive loading with IntersectionObserver, live update polling and notification, utility functions (time formatting, DOM helpers, throttling), core test coverage.

Modular, documented functions. Handles loading/error/empty states. Respects API via caching, throttling, and deduplication. Accessible markup with keyboard navigation and ARIA support. Core logic covered by tests in tests/.

## Performance Guidelines

Use DocumentFragment for batch DOM inserts to minimize reflows. Throttle scroll handlers and use rootMargin with IntersectionObserver for preloading. Limit initial comment depth; lazy-load nested replies if implemented. Cache aggressively with simple LRU eviction when memory grows. Log errors silently in production; enable verbose logging only in development.

## Testing

Run basic tests with Node.js 18+:

```
node --test tests/

```

Focus coverage on: API client caching and deduplication logic, Post/Comment model normalization, time formatting utilities, and state update flows.

## Deployment

Deploy as a static site to any hosting platform: GitHub Pages, Netlify, Vercel, or Cloudflare Pages. Set Cache-Control: public, max-age=300 for JS/CSS assets. Enable HTTPS and HTTP/2. No server-side code required.

## License

MIT License. Copyright © 2026 Hacker News Reader Team.

This project consumes the Hacker News API (https://github.com/HackerNews/API), provided by Y Combinator. We are not affiliated with Y Combinator or Hacker News.

## Contributing

Fork the repository and create a feature branch (feat/your-feature). Keep changes focused and update documentation if behavior or APIs change. Open a pull request with a clear description and testing notes. Require at least one approval before merging. For major changes, open an issue first to discuss direction.
