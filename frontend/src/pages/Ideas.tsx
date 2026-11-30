import { useEffect, useState } from "react";
import { api, type Idea } from "../api/client";

const BUDGET: Record<string, string> = { low: "€", medium: "€€", high: "€€€" };
const FORMAT: Record<string, string> = { home: "Дома", outdoor: "На природе" };

export default function Ideas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [open, setOpen] = useState<string | null>("palace-ball");
  const [error, setError] = useState(false);

  useEffect(() => {
    api.ideas().then(setIdeas).catch(() => setError(true));
  }, []);

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Идеи праздника</h1>
        <p className="muted">Выберите тему вечера. Наша любимая, конечно, «Дворцовый бал» 👑</p>
      </header>
      {error && <p className="notice">Не удалось загрузить идеи: проверьте, что бэкенд запущен.</p>}

      <div className="stack">
        {ideas.map((idea) => {
          const isOpen = open === idea.id;
          return (
            <article key={idea.id} className={`card frame idea ${idea.featured ? "featured" : ""}`}>
              <button className="idea-head" onClick={() => setOpen(isOpen ? null : idea.id)} aria-expanded={isOpen}>
                <span className="idea-emoji">{idea.emoji}</span>
                <span className="idea-titles">
                  <span className="idea-title">
                    {idea.title} {idea.featured && <span className="badge">Выбор бала</span>}
                  </span>
                  <span className="muted">{idea.tagline}</span>
                </span>
                <span className="idea-meta">
                  <span className="chip">{FORMAT[idea.format]}</span>
                  <span className="chip">👥 {idea.guests}</span>
                  <span className="chip">{BUDGET[idea.budget]}</span>
                </span>
              </button>

              {isOpen && (
                <div className="idea-body">
                  <p><strong>Дресс-код:</strong> {idea.dress_code}</p>
                  <div className="grid-3">
                    <div>
                      <h3>✨ Декор</h3>
                      <ul>{idea.decor.map((d) => <li key={d}>{d}</li>)}</ul>
                    </div>
                    <div>
                      <h3>🍽 Меню</h3>
                      <ul>{idea.menu.map((d) => <li key={d}>{d}</li>)}</ul>
                    </div>
                    <div>
                      <h3>🎻 Музыка</h3>
                      <ul>{idea.playlist.map((d) => <li key={d}>{d}</li>)}</ul>
                    </div>
                  </div>
                  <h3>🕰 Программа</h3>
                  <ol className="timeline">
                    {idea.schedule.map((s) => (
                      <li key={s.time + s.what}>
                        <span className="time">{s.time}</span>
                        <span>{s.what}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
