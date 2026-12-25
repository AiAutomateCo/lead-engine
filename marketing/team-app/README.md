# Marketing team

A Claude Code mod for AutomateCo's marketing project. It opens a map of the marketing team beside the chat when a session starts
in the project: the director, the research and numbers teams, the makers, you and your customers. Pick a job to follow the work from one person to the
next, or pick a person to see who they work with. `/team` opens it as large as the app allows.

It opens by itself only where `marketing/board.md` exists. It reads the team from `marketing/team.json`, and sends nothing anywhere.
Change that file to change the map. `hooks/team.ts` holds a copy for when the file is missing.
