# 🔒☀️ LockIn

**Plan your day, week and month. Tick tasks off. Get a sunshine score.**

LockIn is a bright, positive planner built around one idea: *a routine only works if you can see how you're doing.*
Start from a proven template, tweak it each week, and LockIn turns your completed tasks into a
**sunshine score (0–100)**, with strong points, weak points and advice matched to your score.

![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-build-646cff?logo=vite&logoColor=white)
![Storage](https://img.shields.io/badge/data-localStorage-orange)
![Backend](https://img.shields.io/badge/backend-not%20required-brightgreen)

<!-- Add a screenshot or GIF here: docs/screenshot.png -->

---

## ✨ Features

| | |
|---|---|
| 🗓️ **Day / Week / Month views** | Plan and review at three zoom levels. |
| 🧩 **6 starter templates** | Sunrise Starter, Student Focus, Professional Balance, Wellness & Fitness, Creator & Side Project, Blank Canvas. |
| ✏️ **Fully editable tasks** | Time, life area, priority (★ 1–3) and repeat days, all adjustable. |
| 🔁 **Smart weekly plans** | Edits apply to one week. Unopened weeks inherit your latest plan. |
| ☀️ **Sunshine score** | Weighted completion for any day, week or month. |
| 💪 **Strong and weak points** | Per-area analysis across Body, Mind, Focus, Health, Growth and Joy. |
| 💾 **Backup and restore** | Export or import everything as JSON from ⚙️ settings. |
| 🔌 **Zero backend** | Runs as a static site. Add an API later if you want sync. |

---

## 🚀 Quick start

Requires Node 18+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in dist/, deployable to any static host
npm test          # scoring unit tests
```

---

## 🧮 How the score works

Every task carries a weight from its priority:

| Priority | Weight |
|---|---|
| ★ | 1 |
| ★★ | 2 |
| ★★★ | 3 |

```
score = (weight of completed tasks ÷ weight of planned tasks) × 100
```

This works for a day, a week or a month. **Future days are ignored**, so you are never penalised
for tomorrow.

**Example:** you planned three tasks (★★★, ★★, ★) and finished the ★★★ and the ★.
Score = (3 + 1) ÷ (3 + 2 + 1) × 100 = **67 → Steady Sunrise**.

### Score bands

| Score | Band |
|---|---|
| 90+ | 🌟 Radiant |
| 75–89 | ☀️ Glowing |
| 60–74 | 🌤️ Steady Sunrise |
| 40–59 | 🌥️ Warming Up |
| 0–39 | 🌅 Fresh Dawn |

Each band comes with its own pre-written advice. Edit `BANDS` in `src/data/content.js` to change it.

---

## 🔍 What the review shows

- **Strong areas**: life areas at **75%+** completion.
- **Weak areas**: life areas **below 60%**.
- **Most-skipped tasks**: the habits that keep slipping.
- **Best and toughest day** of the period.
- **Daily rhythm**: how you do in the morning, afternoon and evening.
- **Discipline**: the percentage of days that scored 60 or higher.
- **Day streak**: consecutive days that reached 60+.
- **Trend**: change versus the previous week or month.

---

## 🗂️ Project layout

```
src/
├── data/content.js       Templates, score bands, advice and quotes. Edit this to customise.
├── lib/
│   ├── scoring.js        Pure scoring and review logic (unit-tested in tests/)
│   ├── storage.js        Persistence layer: swap localStorage for an API here
│   └── usePlanner.js     State and actions hook
└── components/           Day / Week / Month / Templates / Guide views, Review, Modals, shared parts
tests/                    Scoring unit tests
```

---

## 🎨 Customising

- **Add a template**: add an entry to the templates list in `src/data/content.js`.
- **Change what counts as strong or weak**: adjust the 75% and 60% thresholds in `src/lib/scoring.js`.
- **Rewrite the advice or quotes**: edit `BANDS` and the quotes in `content.js`. No code changes are needed.

---

## 🔌 Adding a backend (FastAPI or any REST API)

All persisted data is a single JSON object (documented in the comment at the top of `scoring.js`),
so the swap is small. Only `src/lib/storage.js` changes:

```js
// storage.js: localStorage replaced by an API
const API = import.meta.env.VITE_API_URL ?? "/api";

export async function loadState() {
  const res = await fetch(`${API}/state`);
  if (!res.ok) throw new Error("Failed to load state");
  return res.json();
}

export async function saveState(state) {
  await fetch(`${API}/state`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state),
  });
}
```

A minimal FastAPI counterpart:

```python
from fastapi import FastAPI

app = FastAPI()
_db: dict = {}  # replace with SQLite or Postgres, keyed by user

@app.get("/api/state")
def get_state():
    return _db

@app.put("/api/state")
def put_state(state: dict):
    _db.clear()
    _db.update(state)
    return {"ok": True}
```

Note that `loadState` becomes async here, so `usePlanner.js` must `await` it (for example inside `useEffect`).
Once that works, you can split the single blob into per-week or per-day endpoints.

---

## 🛣️ Ideas for later

- Cross-device sync through the backend above
- Browser notifications for upcoming tasks
- Installable PWA with offline support
- Dark mode
- Shareable weekly score cards

---

## 🧪 Tests

`npm test` runs the scoring unit tests. Because `scoring.js` is pure, new score or review rules are easy
to test without touching the UI.

---
