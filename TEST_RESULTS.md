# Actual local checks — 2026-12-10

| Check | Result |
|---|---|
| Node.js | v22.16.0 |
| npm | 10.9.2 |
| `npm test` | PASS: 9 tests, 0 failures |
| TypeScript parser syntax check | PASS: 10 JS/JSX/TS source files, 0 syntax errors (not a typecheck) |
| `npm install --fetch-retries=0 --fetch-timeout=8000 --no-audit --no-fund` | BLOCKED: EAI_AGAIN registry.npmjs.org DNS |
| `npm run build` | BLOCKED: Vite not installed because npm install failed |
| `npm run dev` / browser | Not run: dependencies absent |
| SQL migration / auth / cross-user RLS | Not run: no Supabase project credentials |
| Gemini / YouTube / live end-to-end | Not run: no connected services/browser build |
| GitHub / Vercel deployment | Not performed: no authorized accounts |

Tests cover URL validation, timestamp parsing/order/end calculation, curriculum order integrity, milestone logic, deterministic grading, India local day and streaks. These results do not establish that the full app runs or is production-ready. Raw output: `test.log`, `syntax.log`, `install.log`, `build.log`.
