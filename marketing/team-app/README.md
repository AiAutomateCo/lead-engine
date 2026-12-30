# Marketing OS panel

A Claude Code mod for AutomateCo's marketing project. When a session starts in the project it opens Marketing OS beside the chat: every reel, ad, post,
email and page with its status, what's waiting on the owner, and a link to the same button on the full page, where the videos play.
A panel can't show photos or video in a cloud session or on a phone, so each piece is drawn as a card with its own headline.

- `/os` opens it again. `/team`, or **See the team** in the panel, opens the team map. The map never opens by itself.
- It opens only where `marketing/board.md` exists, and sends nothing anywhere.
- The work comes from `marketing/work.json`, the team from `marketing/team.json`. `hooks/work.ts` and `hooks/team.ts` hold
  copies for when those files are missing.
