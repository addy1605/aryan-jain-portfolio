# Aryan Jain — portfolio

A one-photo portfolio. Aryan stands on the centre circle of a floodlit stadium; scroll and the camera moves over him:

1. **Brain** — projects orbit his head as footballs. Each project first shows the thinking (problem, insight, decisions).
2. **Hands** — the laptop shows what was built; the Hands section lists his skills.
3. **Feet** — the ball. Kick it to reveal contact links, experience and certifications.

Plain HTML, CSS and ES modules. No build step.

## Edit content

| What | File |
|---|---|
| Name, role, contact links, client-name toggle | `js/config.js` |
| Projects, principles, skills, experience, certifications | `js/data.js` |
| Scene photo, ball sprite, floor patch | `img/` (rebuilt with `tools/stadium.py`) |

- `SHOW_CLIENT_NAMES` is `false` until client names are cleared for public use.
- Project screenshots go in `img/projects/<id>.webp` and are switched on with `shot:` in `js/data.js`.

## Run locally

```
python3 -m http.server 8000
```

## Deploy

Static site — deploys to Vercel as-is (framework: none, no build command).

## The match theme

- Projects are fixtures: `match.opponent` in `js/data.js` names the *problem*, never a person or company. `match.say` holds the two commentary lines.
- `LINEUP` picks the eleven skills on the tactics board and the projects each was used on. Anything in `SKILLS` that isn't picked shows on the bench.
- No invented scores, minutes or ratings. The only score on the site is the visitor's own penalty tally.
- No real club, league or broadcaster branding.
