# Portfolio Chat Implementation Plan

> Follow the repo UI, testing, and verification rules for each task.

The Home integration is commented out while the experiment is paused.

**Goal** — Give visitors a Gemma-powered way to explore Rafi's public portfolio, with a local FAQ when AI is unavailable.

**Architecture** — React submits to a same-origin Worker. Gemma selects public record IDs and a language. The application renders the verified records and links from the project data. Vite also runs the local FAQ without a Cloudflare account.

**Stack** — React, Vite, JavaScript, Cloudflare Workers AI Free, native dialog and Node tests.

## Constraints

- English controls, English and Indonesian answers. Reuse the existing portfolio data and design tokens.
- Keep CV downloads and contact links native. Retain the Preview status for temporary projects.
- Bound request sizes, history, model output, request time and anonymous rate. Keep conversations in memory.
- Keep deployment and real inference as separate, user-authorized steps.

## Tasks

- [x] Write and run `tests/portfolio-chat.test.js` against the intended `/api/chat` contract. Cover known FAQ, incomplete evidence, invalid model IDs, malformed or excessive requests, missing AI and rate limits.
- [x] Add `src/data/chat.js`, `worker/chat.js` and `wrangler.jsonc`. `findChatFaq(question)` resolves common exact questions and `materializeChatReply(selection)` turns known IDs into localized text and trusted links. The Worker accepts a question and up to two previous questions.
- [x] Add `src/components/PortfolioChat.jsx` and its styles. Mount on active Home, keep starter actions local, dismiss natively and cancel requests when closing or leaving Home. Check desktop, 375 px, keyboard and reduced motion.
- [x] Verify `npm run check`, Worker bundling, SPA assets and error responses. Document the local FAQ and the authenticated live-model preview separately in the README.
