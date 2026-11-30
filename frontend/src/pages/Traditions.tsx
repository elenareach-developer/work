import { useEffect, useMemo, useState } from "react";
import { api, type Tradition } from "../api/client";

function shuffle<T>(xs: T[]): T[] {
  return [...xs].sort(() => Math.random() - 0.5);
}

function Quiz({ traditions }: { traditions: Tradition[] }) {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const q = useMemo(() => {
    if (traditions.length < 4) return null;
    const answer = traditions[Math.floor(Math.random() * traditions.length)];
    const options = shuffle([answer, ...shuffle(traditions.filter((t) => t.id !== answer.id)).slice(0, 3)]);
    return { answer, options };
    // новый вопрос на каждый раунд
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traditions, round]);

  if (!q) return null;

  const choose = (id: string) => {
    if (picked) return;
    setPicked(id);
    if (id === q.answer.id) setScore((s) => s + 1);
  };

  return (
    <section className="card frame quiz">
      <h2>Угадай страну 🎩 <span className="muted small">· счёт {score}</span></h2>
      <p className="quiz-q">«{q.answer.text}»</p>
      <div className="quiz-options">
        {q.options.map((o) => {
          const state = picked ? (o.id === q.answer.id ? "right" : o.id === picked ? "wrong" : "") : "";
          return (
            <button key={o.id} className={`quiz-opt ${state}`} onClick={() => choose(o.id)}>
              {o.flag} {o.country}
            </button>
          );
        })}
      </div>
      {picked && (
        <button
          className="btn-gold"
          onClick={() => {
            setPicked(null);
            setRound((r) => r + 1);
          }}
        >
          Следующий вопрос →
        </button>
      )}
    </section>
  );
}

export default function Traditions() {
  const [items, setItems] = useState<Tradition[]>([]);
  const [query, setQuery] = useState("");
  const [spotlight, setSpotlight] = useState<Tradition | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.traditions()
      .then((t) => {
        setItems(t);
        setSpotlight(t[Math.floor(Math.random() * t.length)] ?? null);
      })
      .catch(() => setError(true));
  }, []);

  const visible = items.filter((t) =>
    (t.country + t.title + t.text).toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Традиции мира</h1>
        <p className="muted">Атлас новогодних ритуалов. Добавьте в свой бал щепотку заграничной магии 🌍</p>
      </header>
      {error && <p className="notice">Не удалось загрузить традиции: проверьте, что бэкенд запущен.</p>}

      {spotlight && (
        <section className="card frame spotlight">
          <p className="eyebrow">Попробуй в этом году</p>
          <h2>{spotlight.flag} {spotlight.title}</h2>
          <p>{spotlight.text}</p>
          <p className="gold">✦ {spotlight.try_it}</p>
          <button className="btn-ghost" onClick={() => setSpotlight(items[Math.floor(Math.random() * items.length)])}>
            🎲 Другая традиция
          </button>
        </section>
      )}

      <Quiz traditions={items} />

      <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск по стране или традиции…" aria-label="Поиск" />

      <div className="atlas">
        {visible.map((t) => (
          <article key={t.id} className="card frame parchment">
            <span className="flag">{t.flag}</span>
            <h3>{t.country}</h3>
            <p className="gold small">{t.title}</p>
            <p className="small">{t.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
