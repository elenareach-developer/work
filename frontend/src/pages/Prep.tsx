import { useEffect, useState, type FormEvent } from "react";
import { api, type Category, type Guest, type GuestStatus, type Task, type Week } from "../api/client";

const WEEKS: { id: Week; label: string; dates: string }[] = [
  { id: "week4", label: "За 4 недели", dates: "1–7 декабря" },
  { id: "week3", label: "За 3 недели", dates: "8–14 декабря" },
  { id: "week2", label: "За 2 недели", dates: "15–21 декабря" },
  { id: "week1", label: "Последняя неделя", dates: "22–30 декабря" },
  { id: "dec31", label: "31 декабря", dates: "День бала" },
];

const CATS: Record<Category, string> = {
  decor: "✨ Декор",
  food: "🍽 Еда",
  cleaning: "🧹 Уборка",
  outfit: "👗 Наряд",
  other: "📌 Другое",
};

const GUEST_STATUS: Record<GuestStatus, string> = { invited: "✉️ Приглашён", yes: "✅ Придёт", no: "❌ Не придёт" };
const NEXT_STATUS: Record<GuestStatus, GuestStatus> = { invited: "yes", yes: "no", no: "invited" };

export default function Prep() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("other");
  const [week, setWeek] = useState<Week>("week4");
  const [guestName, setGuestName] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([api.tasks(), api.guests()])
      .then(([t, g]) => {
        setTasks(t);
        setGuests(g);
      })
      .catch(() => setError(true));
  }, []);

  const addTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const t = await api.addTask({ title: title.trim(), category, week });
    setTasks((ts) => [...ts, t]);
    setTitle("");
  };

  const toggle = async (t: Task) => {
    const u = await api.patchTask(t.id, { done: !t.done });
    setTasks((ts) => ts.map((x) => (x.id === u.id ? u : x)));
  };

  const remove = async (id: number) => {
    await api.deleteTask(id);
    setTasks((ts) => ts.filter((x) => x.id !== id));
  };

  const addGuest = async (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const g = await api.addGuest(guestName.trim());
    setGuests((gs) => [...gs, g]);
    setGuestName("");
  };

  const cycleGuest = async (g: Guest) => {
    const u = await api.patchGuest(g.id, { status: NEXT_STATUS[g.status] });
    setGuests((gs) => gs.map((x) => (x.id === u.id ? u : x)));
  };

  const removeGuest = async (id: number) => {
    await api.deleteGuest(id);
    setGuests((gs) => gs.filter((x) => x.id !== id));
  };

  const coming = guests.filter((g) => g.status === "yes").length;

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Подготовка к балу</h1>
        <p className="muted">План по неделям, от первых приглашений до охлаждённого шампанского 🥂</p>
      </header>
      {error && <p className="notice">Не удалось загрузить данные: проверьте, что бэкенд запущен.</p>}

      <form className="card frame form-row" onSubmit={addTask}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Новая задача, например «Купить маски»" aria-label="Задача" />
        <select value={category} onChange={(e) => setCategory(e.target.value as Category)} aria-label="Категория">
          {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={week} onChange={(e) => setWeek(e.target.value as Week)} aria-label="Когда">
          {WEEKS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
        </select>
        <button className="btn-gold" type="submit">Добавить</button>
      </form>

      <div className="weeks">
        {WEEKS.map((w) => {
          const list = tasks.filter((t) => t.week === w.id);
          return (
            <section key={w.id} className="card frame">
              <h2 className="week-title">{w.label}</h2>
              <p className="muted small">{w.dates}</p>
              {list.length === 0 && <p className="muted small">Пока пусто</p>}
              <ul className="checklist">
                {list.map((t) => (
                  <li key={t.id} className={t.done ? "done" : ""}>
                    <label>
                      <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
                      <span>{t.title}</span>
                    </label>
                    <span className="chip small">{CATS[t.category]}</span>
                    <button className="icon-btn" onClick={() => remove(t.id)} aria-label={`Удалить «${t.title}»`}>×</button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="card frame">
        <h2>Список гостей <span className="muted small">· придут {coming} из {guests.length}</span></h2>
        <form className="form-row" onSubmit={addGuest}>
          <input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Имя гостя" aria-label="Имя гостя" />
          <button className="btn-gold" type="submit">Пригласить</button>
        </form>
        <ul className="guest-list">
          {guests.map((g) => (
            <li key={g.id}>
              <span>{g.name}</span>
              <button className={`chip status-${g.status}`} onClick={() => cycleGuest(g)} title="Нажмите, чтобы сменить статус">
                {GUEST_STATUS[g.status]}
              </button>
              <button className="icon-btn" onClick={() => removeGuest(g.id)} aria-label={`Удалить ${g.name}`}>×</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
