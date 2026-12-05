import { useState, useEffect } from "react";
import Login from "./pages/Login.jsx";
import Search from "./pages/Search.jsx";
import Board from "./pages/Board.jsx";
import Dashboard from "./pages/Dashboard.jsx";

const TABS = ["Search", "Board", "Dashboard"];

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
  });
  const [tab, setTab] = useState("Search");
  const [boardKey, setBoardKey] = useState(0);

    const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user || !localStorage.getItem("token")) return <Login onLogin={setUser} />;

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <h1 className="font-bold text-lg">JobNest — Discover. Apply. Grow.</h1>
          <nav className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); if (t !== "Search") setBoardKey((k) => k + 1); }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  tab === t ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t}
              </button>
            ))}
          </nav>
          <div className="text-sm text-slate-500 flex items-center gap-3">
            <span>{user.name}</span>
              <button onClick={() => setDark(!dark)} className="px-2 py-1 rounded-lg border text-xs">
              {dark ? "☀️ Light" : "🌙 Dark"}
            </button>
            <button onClick={logout} className="text-red-600 font-medium">Logout</button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-4">
        <div className={tab === "Search" ? "" : "hidden"}><Search /></div>
        {tab === "Board" && <Board key={boardKey} />}
        {tab === "Dashboard" && <Dashboard key={boardKey} />}
      </main>
    </div>
  );
}
