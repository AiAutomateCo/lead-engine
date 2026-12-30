# Marketing OS

The owner's page: every button opens on the real work, with the team map under it. It's private to the owner at https://claude.ai/artifact/G1Y9jUTVTJcN3UN77RM9jx

| File | What's in it |
| --- | --- |
| `../work.json` | Every piece: name, date, status, file, and the day a post goes out. Also the ad dates, the to-do list before ads, the tests, and what's waiting on the owner |
| `../private/now.json` | Ad money, ad results, how many shops were called, who's waiting. Never in git. No names or phone numbers, only counts |
| `../team.json` | The team and the order of work |
| `shots/` | Pictures of pages that are live or in draft. Take them again when a page changes |
| `index.html`, `build.py` | The page, and the script that puts it together |

**Update it whenever a piece is made, its status changes, or new numbers come in:**

1. Change `work.json` or `private/now.json`. Statuses: `yes` (needs the owner's yes), `live`, `running`, `hold`, `stuck` (can't send yet), `done`
2. `python3 marketing/app/build.py`. It writes the page to `marketing/private/app/`, with smaller copies of the videos
3. Look at the button you changed. Then publish the changed files to the same page (slug `798c46f0-da2e-4226-ad9b-c994c076863b`)

The numbers don't move by themselves. While ads run, `now.json` is updated at every daily money check.
If `now.json` is missing (it isn't in git, so a new session won't have it), read it back from the page with `read_file` before you change anything.

"Hands full, new opening" isn't in git while its call count is private. What it takes to rebuild it is on the page, in `keep/`.
