import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, rub, type Budget, type EventInfo, type Task, type Tradition } from "../api/client";
import Chandelier from "../components/Chandelier";
import Countdown from "../components/Countdown";

const FALLBACK_EVENT: EventInfo = {
  title: "Дворцовый бал · Bonne Année 2027",
  starts_at: "2026-12-31T20:00:00",
  midnight: "2027-01-01T00:00:00",
  theme: "palace-ball",
};

export default function Dashboard() {
  const [event, setEvent] = useState<EventInfo>(FALLBACK_EVENT);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [tradition, setTradition] = useState<Tradition | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    Promise.all([api.event(), api.tasks(), api.budget(), api.randomTradition()])
      .then(([e, t, b, tr]) => {
        setEvent(e);
        setTasks(t);
        setBudget(b);
        setTradition(tr);
      })
      .catch(() => setOffline(true));
  }, []);

  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div className="stack">
      <section className="card hero frame">
        <Chandelier />
        <p className="eyebrow">Вы приглашены на</p>
        <h1 className="hero-title">Дворцовый бал</h1>
        <p className="hero-date">31 декабря 2026 · сбор гостей в 20:00</p>
        <p className="muted">До боя курантов осталось</p>
        <Countdown target={event.midnight} />
      </section>

      {offline && (
        <p className="notice">
          Бэкенд не отвечает. Запустите FastAPI на порту 8000, и данные появятся. Отсчёт работает и без него ✨
        </p>
      )}

      <div className="grid-3">
        <Link to="/prep" className="card frame stat">
          <span className="stat-icon">📜</span>
          <span className="stat-num">{pct}%</span>
          <span className="stat-label">подготовки ({done} из {tasks.length})</span>
          <span className="progress"><span style={{ width: `${pct}%` }} /></span>
        </Link>
        <Link to="/gifts" className="card frame stat">
          <span className="stat-icon">🎁</span>
          <span className="stat-num">{budget ? `${budget.gifts_given}/${budget.gifts_total}` : "—"}</span>
          <span className="stat-label">подарков вручено</span>
          {budget && <span className="muted small">Потрачено {rub(budget.spent)} из {rub(budget.planned)}</span>}
        </Link>
        <Link to="/traditions" className="card frame stat">
          <span className="stat-icon">{tradition?.flag ?? "🌍"}</span>
          <span className="stat-num small-num">{tradition?.title ?? "Традиции мира"}</span>
          <span className="stat-label">{tradition?.try_it ?? "Попробуйте новую традицию в этом году"}</span>
        </Link>
      </div>

      <section className="card frame">
        <h2>Программа вечера</h2>
        <ol className="timeline">
          {[
            ["20:00", "Приём гостей и welcome-шампанское 🥂"],
            ["21:00", "Торжественный ужин 🍽"],
            ["22:30", "Первый вальс и конкурс костюмов 👑"],
            ["23:55", "Тосты и записки с желаниями ✍️"],
            ["00:00", "Бой курантов и фейерверк 🎆"],
            ["00:30", "Танцы до утра 💃"],
          ].map(([time, what]) => (
            <li key={time}>
              <span className="time">{time}</span>
              <span>{what}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
