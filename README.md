# SkillOS AI
**Build Skills. Stay Consistent. Master Your Future.**

Private, single-user learning platform for timestamped YouTube courses. React/Vite, Tailwind, Lucide, React Router, Supabase Auth/Postgres/Edge Functions, Gemini, YouTube IFrame API, Recharts, npm, Vercel. Defaults: Suji, 180 minutes/day, Tamil mixed with simple English, Asia/Kolkata, ₹0 learning budget. No demo records, public signup UI, or video downloads.

## Status — 10 December 2026
Source implementation prepared. Nine pure-logic tests passed and source syntax parsed. **Not production-verified**: the build environment cannot resolve registry.npmjs.org (`EAI_AGAIN`), so packages could not be installed; Vite build and browser testing were blocked. No Supabase/Gemini/GitHub/Vercel accounts were configured, so migration, live auth, RLS, Gemini, video playback, persistence and deployment remain untested. Dependency versions are pinned starting points, not a verified current security/compatibility audit. No lockfile is included because install failed. Generate and commit it after a successful install. No hosted URL exists.

## 1. Local setup (Windows PowerShell)
Install Node.js 22 LTS or a supported newer LTS from https://nodejs.org/. Extract the archive, then open the `SkillOS-AI` directory in VS Code. In the terminal:

```powershell
npm install
npm test
Copy-Item .env.example .env.local
```

## 2. Supabase
1. Create a new dedicated project at https://supabase.com/dashboard. Do not reuse production projects containing unrelated tables. Choose the free plan if available.
2. In SQL Editor, open a new query and paste the entire `supabase/migrations/001_initial.sql` file. Run it once on the new database. The SQL transaction creates the 12 learning tables plus a temporary AI-lock table, ownership policies and composite foreign keys. Do not run twice.
3. Under Authentication → Users, add your user with email/password and auto-confirm the email if available. In Authentication settings, disable new user signups (the exact dashboard labels may vary). Keep email/password login enabled. Do not use a publicly shared account.
4. In project API settings, copy Project URL and legacy anon key (or publishable key). Put them in `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
```

Never use the service-role or secret key in this file. The browser key is intentionally public; RLS is the security boundary. No password or private API key belongs in Git.

## 3. Gemini AI (server only)
1. Open https://aistudio.google.com/apikey and create a key for a project eligible for free usage. Review the current limits and data terms before sending content. Select a text model supporting JSON structured output and accessible to your account: https://ai.google.dev/gemini-api/docs/models. Use its exact API model ID, without the `models/` prefix. The app intentionally does not hardcode a model that may be retired or unavailable to new accounts.
2. In Supabase Edge Functions → Secrets, add `GEMINI_API_KEY` and `GEMINI_MODEL`. `SUPABASE_URL` and `SUPABASE_ANON_KEY` are automatically provided in a hosted Supabase function.
3. Deploy the included Edge Function using the CLI from the project directory. Supabase CLI via npm requires Node 20+; these commands use its npm executable. See https://supabase.com/docs/guides/functions/deploy.

```powershell
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy ai --no-verify-jwt
```

`verify_jwt = false` disables the gateway's legacy JWT check only; the function itself requires a bearer token and validates it with Supabase Auth `getUser()` before every action. Database requests carry that caller token and are subject to RLS. Do not remove the function-level check. Use dashboard secrets rather than putting keys in terminal history. If using an older project or altered environment, verify the automatically provided anon key exists.

AI actions: `generate_course`, `generate_lesson_material`, `generate_questions`, `review_code`, `explain_answer`, `tutor_question`. Requests are limited by size, with a 55-second fetch timeout, rate-limit handling, output schema checks, material cache, and a per-user/action lock. Imported text is treated as untrusted; no AI output executes code or HTML. Gemini receives submitted learning content; do not include sensitive or private information you do not want sent to Google. Free quotas vary and may change. Manual curriculum/video access work independently of Gemini once Supabase is configured.

## 4. Run
```powershell
npm run dev
```
Open the localhost URL printed by Vite. Sign in with the account created in Supabase. Create a course using a real embeddable YouTube video and accurate chapters. Example formatting (not a real course):
```
00:00 Introduction
02:14 Getting started
15:30 Variables
01:20:45 Functions
```
Manual preview works without Gemini; rename/split modules, edit lesson titles/objectives and save. AI mode groups original ordered chapters. Select a lesson, play original video, generate material, study notes, practice, and complete assessment. Manually confirm video/notes completion; practice requires all five self-confirmed exercises and quiz requires submission (not a passing score). No automatic completion merely from watching. Timer on dashboard pauses when hidden; use manual entry for VS Code/external study. Save before navigating away. Settings can edit study target, distribution, language, timezone and streak threshold.

## 5. GitHub and Vercel
Run tests, audit and build first. Resolve any vulnerabilities or dependency conflicts before deploying.
```powershell
npm test
npm audit
npm run build
npm run preview
```
Create a new private empty repository named `SkillOS-AI` on https://github.com/new, then:
```powershell
git init
git add .
git commit -m "Initial SkillOS AI MVP"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/SkillOS-AI.git
git push -u origin main
```
Import the repo at https://vercel.com/new (Vite framework, `npm run build`, output `dist`). Set only the two `VITE_` public environment variables in Vercel. Deploy, then open the generated URL. The included `vercel.json` handles SPA route refreshes. Add the deployed URL to Supabase Auth URL configuration if needed. Do not put Gemini or service-role secrets in Vercel. Verify the hosted app with the checklist below.

## 6. Implementation scope
- Implemented in source (live verification pending): auth/protected routes, course create/edit/delete, editable module preview, timestamp parser, original YouTube player with saved playback, cached AI materials, five exercises with hints/solutions/static review, objective quiz scoring/history, four milestones, resume, dashboard, daily planner, timer, reflections, notes/search, tutor, manual/incorrect-answer revision scheduling, progress chart and 30-day calendar.
- Decisions: one generated material JSON document contains exercises/questions; the separate `questions` table is reserved for future normalized question editing (currently unused). Quiz grading is deterministic in the browser and saved to owner-scoped data; this is a private self-study system, not a tamper-proof exam. Practice completion is self-reported. Practice Lab links into classroom rather than a separate editor. Notes use Markdown-compatible plain text, not rendered Markdown. Regeneration resets practice and quiz milestones and preserves historic quiz attempts. Course editing changes metadata, not existing curriculum timestamps. Manual split organizes chapters into contiguous modules. A revision task is scheduled on an incorrect quiz answer or unchecking a completed exercise, not automatically from every never-attempted exercise.
- Deferred: descriptive/short-answer grading UI, standalone extra-question generation UI, durable autosave for unsaved study timer or code drafts, inactivity detection while the dashboard remains visible, automatic scheduling for all abandoned exercises, difficulty filtering across practice, separate exercise execution, full curriculum editing after saving, whole-course reset, fine-grained analytics, exhaustive accessibility/security audit, large-data pagination. Current queries load the user's records at once (Supabase default row limits apply). No payments, marketplace, roles, certificates, native app, code compiler or video hosting.

## 7. Acceptance checklist (not yet executed against live services)
- [ ] Run migration successfully; test unauthenticated reads/writes and cross-user access with a temporary test account in an isolated project, then remove it and disable signup.
- [ ] Log in/out, refresh protected route, confirm data persistence; verify missing configuration and bad password messages.
- [ ] Create manual course while Gemini is unavailable; try malformed URLs, duplicate/decreasing timestamps; preview and split modules; delete a test course.
- [ ] Generate AI curriculum and confirm original timestamps/order; verify model errors and rate-limit errors are visible.
- [ ] Open embeddable video; test start/end, pause, reload, next/previous, speed, fullscreen, disabled embedding link.
- [ ] Generate five exercises/questions, reload to verify cache, regenerate and verify milestone reset; test code-review label, hints before solution.
- [ ] Submit known correct/incorrect quiz answers; verify score and history; check revision due dates after 1/3/7 days.
- [ ] Finish all four milestones; verify dashboard/course progress. Reset lesson and verify saved history remains.
- [ ] Record study session, pause/resume and manual time; verify today, streak, weekly chart and notes.
- [ ] Run production build, inspect browser console, responsive layout/keyboard navigation, network requests for secrets and Vercel deep-link reload.

See `TEST_RESULTS.md` for actual local checks, and `supabase/migrations/001_initial.sql` / `supabase/functions/ai/index.ts` for backend code.
