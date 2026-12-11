import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  LibraryBig,
  PlusCircle,
  Code2,
  RotateCcw,
  ChartNoAxesColumn,
  Settings as SettingsIcon,
  LogOut,
  GraduationCap,
  Menu,
} from "lucide-react";
import { Provider, useApp } from "./components/Context";
import { ErrorBox, Field, useAction } from "./components/UI";
import { db, unwrap } from "./lib/db";
import { CourseList, CreateCourse, EditCourse } from "./pages/Courses";
import { Classroom, Practice } from "./pages/Classroom";
import { Dashboard, Revision, ProgressPage, Settings } from "./pages/Study";
import "./styles.css";
function Login() {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    a = useAction();
  return (
    <main className="min-h-screen grid place-items-center p-5">
      <div className="panel max-w-sm w-full space-y-5">
        <div className="flex gap-3 items-center">
          <div className="rounded-lg bg-violet-700 p-2">
            <GraduationCap />
          </div>
          <h1>SkillOS AI</h1>
        </div>
        <p className="muted">Private learning workspace · Sign in</p>
        {!db ? (
          <ErrorBox error="Supabase is not configured. Copy .env.example to .env.local, set your project URL and anon key, then restart Vite." />
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              a.run(async () =>
                unwrap(await db.auth.signInWithPassword({ email, password })),
              );
            }}
          >
            <Field label="Email">
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Password">
              <input
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <ErrorBox error={a.error} />
            <button className="btn w-full" disabled={a.busy}>
              {a.busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        )}
        <p className="muted">
          Account creation is managed in Supabase. No public registration.
        </p>
      </div>
    </main>
  );
}
const nav = [
  ["/", "Dashboard", LayoutDashboard],
  ["/courses", "My Courses", LibraryBig],
  ["/create", "Create Course", PlusCircle],
  ["/practice", "Practice Lab", Code2],
  ["/revision", "Revision Center", RotateCcw],
  ["/progress", "Progress", ChartNoAxesColumn],
  ["/settings", "Settings", SettingsIcon],
];
function App() {
  const { session, data, error, refresh, notice, profile } = useApp(),
    [menu, setMenu] = useState(false),
    a = useAction();
  if (session === undefined)
    return <div className="p-8 animate-pulse">Loading workspace…</div>;
  if (!session) return <Login />;
  if (!data)
    return (
      <div className="p-8 space-y-3">
        <ErrorBox error={error} />
        {error ? (
          <button className="btn" onClick={() => refresh().catch(() => {})}>
            Retry
          </button>
        ) : (
          <div className="animate-pulse panel">
            Loading your learning records…
          </div>
        )}
        <button className="btn secondary" onClick={() => db.auth.signOut()}>
          Sign out
        </button>
      </div>
    );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[228px_minmax(0,1fr)]">
      <header className="lg:hidden flex items-center justify-between p-4 border-b border-zinc-800">
        <button
          aria-label="Toggle navigation"
          onClick={() => setMenu((x) => !x)}
        >
          <Menu />
        </button>
        <span className="font-semibold">SkillOS AI</span>
      </header>
      <aside
        className={`${menu ? "block" : "hidden"} lg:block lg:sticky lg:top-0 lg:h-screen border-r border-zinc-800 bg-[#15151d] p-4`}
      >
        <div className="flex items-center gap-2 py-3 mb-6">
          <div className="bg-violet-700 p-2 rounded-lg">
            <GraduationCap size={22} />
          </div>
          <div>
            <div className="font-semibold">SkillOS AI</div>
            <div className="text-xs text-zinc-500">Personal workspace</div>
          </div>
        </div>
        <nav className="space-y-1">
          {nav.map(([to, label, Icon]) => (
            <NavLink
              end={to === "/"}
              key={to}
              to={to}
              className={({ isActive }) => `nav ${isActive ? "active" : ""}`}
              onClick={() => setMenu(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-zinc-800 mt-8 pt-4">
          <p className="text-sm px-3 mb-2">{profile.display_name}</p>
          <button
            className="nav w-full"
            disabled={a.busy}
            onClick={() => a.run(async () => unwrap(await db.auth.signOut()))}
          >
            <LogOut size={18} /> Sign out
          </button>
          <ErrorBox error={a.error} />
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-7 max-w-[1600px] w-full mx-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/courses" element={<CourseList />} />
          <Route path="/create" element={<CreateCourse />} />
          <Route path="/edit/:id" element={<EditCourse />} />
          <Route
            path="/classroom/:courseId/:lessonId?"
            element={<Classroom />}
          />
          <Route path="/practice" element={<Practice />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 bg-emerald-950 border border-emerald-700 text-emerald-100 rounded-lg p-3 shadow-lg text-sm"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter
    future={{
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    }}
  >
    <Provider>
      <App />
    </Provider>
  </BrowserRouter>
);
