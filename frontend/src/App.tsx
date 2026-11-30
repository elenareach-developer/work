import { NavLink, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import Confetti from "./components/Confetti";
import Dashboard from "./pages/Dashboard";
import Ideas from "./pages/Ideas";
import Prep from "./pages/Prep";
import Gifts from "./pages/Gifts";
import Traditions from "./pages/Traditions";

const NAV = [
  { to: "/", label: "Бал", icon: "👑" },
  { to: "/ideas", label: "Идеи", icon: "🎉" },
  { to: "/prep", label: "Подготовка", icon: "📜" },
  { to: "/gifts", label: "Подарки", icon: "🎁" },
  { to: "/traditions", label: "Традиции", icon: "🌍" },
];

type Theme = "light" | "dark";

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return (localStorage.getItem("theme") as Theme) || "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* private mode */
    }
  }, [theme]);

  return (
    <>
      <Confetti />
      <header className="header">
        <div className="brand">
          <span className="brand-script">Bonne Année!</span>
          <span className="brand-sub">Дворцовый бал · 31 декабря 2026</span>
        </div>
        <nav className="nav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} className="nav-link">
              <span aria-hidden>{n.icon}</span> {n.label}
            </NavLink>
          ))}
        </nav>
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          aria-label="Сменить тему"
          title={theme === "light" ? "Ночь 31-го" : "Дворцовый день"}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/ideas" element={<Ideas />} />
          <Route path="/prep" element={<Prep />} />
          <Route path="/gifts" element={<Gifts />} />
          <Route path="/traditions" element={<Traditions />} />
        </Routes>
      </main>

      <footer className="footer">✦ Fait avec amour pour la nuit du 31 ✦</footer>
    </>
  );
}
