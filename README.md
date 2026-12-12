# Aryan Jain — portfolio

A one-figure portfolio. Scroll and the camera moves over an illustrated Aryan:

1. **Brain** — each project is a thought bubble. Open one to see the thinking (problem, insight, decisions).
2. **Hands** — the same project, zoomed to the hands: what was built, tools, numbers.
3. **Feet** — the football. Kick it to reveal contact links.

Plain HTML, CSS and ES modules. No build step.

## Edit content

| What | File |
|---|---|
| Name, role, contact links, client-name toggle | `js/config.js` |
| Projects, principles, skills, headline numbers | `js/data.js` |
| 3D stadium, figure and camera framings | `js/scene.js` (three.js from jsDelivr) |

- `SHOW_CLIENT_NAMES` is `false` until client names are cleared for public use.
- Every number carries a tag: `actual`, `projection`, `target` or `scope`. Never mark a projection as actual.

## Run locally

```
python3 -m http.server 8000
```

## Deploy

Static site — deploys to Vercel as-is (framework: none, no build command).
