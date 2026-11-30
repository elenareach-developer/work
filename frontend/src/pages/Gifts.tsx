import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, rub, type Budget, type GiftIdea, type GiftStatus, type Person } from "../api/client";

const STATUS: { id: GiftStatus; label: string }[] = [
  { id: "idea", label: "💭 Идея" },
  { id: "bought", label: "🛒 Куплено" },
  { id: "wrapped", label: "🎀 Упаковано" },
  { id: "given", label: "✅ Подарено" },
];

function PersonCard({ person, onChange }: { person: Person; onChange: () => void }) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [ideas, setIdeas] = useState<GiftIdea[] | null>(null);
  const [source, setSource] = useState<"claude" | "catalog" | null>(null);
  const [loading, setLoading] = useState(false);

  const spent = person.gifts.filter((g) => g.status !== "idea").reduce((s, g) => s + g.price, 0);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api.addGift(person.id, { title: title.trim(), price: Number(price) || 0 });
    setTitle("");
    setPrice("");
    onChange();
  };

  const suggest = async () => {
    setLoading(true);
    try {
      const r = await api.giftIdeas({
        interests: person.interests || "новогодние подарки",
        budget: person.budget,
        recipient: person.name,
      });
      setIdeas(r.ideas);
      setSource(r.source);
    } finally {
      setLoading(false);
    }
  };

  const takeIdea = async (i: GiftIdea) => {
    await api.addGift(person.id, { title: i.title, price: i.approx_price });
    setIdeas((xs) => xs?.filter((x) => x !== i) ?? null);
    onChange();
  };

  return (
    <article className="card frame person">
      <header className="person-head">
        <div>
          <h2>{person.name}</h2>
          {person.interests && <p className="muted small">Любит: {person.interests}</p>}
        </div>
        <div className="person-budget">
          <span className={spent > person.budget && person.budget > 0 ? "over" : ""}>{rub(spent)}</span>
          <span className="muted small">из {rub(person.budget)}</span>
        </div>
        <button
          className="icon-btn"
          onClick={async () => {
            await api.deletePerson(person.id);
            onChange();
          }}
          aria-label={`Удалить ${person.name}`}
        >
          ×
        </button>
      </header>

      <ul className="gift-list">
        {person.gifts.map((g) => (
          <li key={g.id} className={`gift status-${g.status}`}>
            <span className="gift-box" aria-hidden>{g.status === "idea" ? "🎁" : g.status === "given" ? "💝" : "🎀"}</span>
            <span className="gift-title">{g.title}</span>
            <span className="muted small">{rub(g.price)}</span>
            <select
              value={g.status}
              onChange={async (e) => {
                await api.patchGift(g.id, { status: e.target.value as GiftStatus });
                onChange();
              }}
              aria-label="Статус подарка"
            >
              {STATUS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <button
              className="icon-btn"
              onClick={async () => {
                await api.deleteGift(g.id);
                onChange();
              }}
              aria-label={`Удалить ${g.title}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <form className="form-row" onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Идея подарка" aria-label="Подарок" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Цена, ₽" inputMode="numeric" className="narrow" aria-label="Цена" />
        <button className="btn-gold" type="submit">Добавить</button>
        <button className="btn-ghost" type="button" onClick={suggest} disabled={loading}>
          {loading ? "Думаю… ✨" : "✨ Подсказать идеи"}
        </button>
      </form>

      {ideas && (
        <div className="ideas-box">
          <p className="muted small">
            {source === "claude" ? "Идеи от Claude 🤖" : "Идеи из каталога бала"}. Нажмите, чтобы добавить:
          </p>
          <div className="idea-chips">
            {ideas.map((i) => (
              <button key={i.title} className="idea-chip" onClick={() => takeIdea(i)} title={i.why}>
                <strong>{i.title}</strong>
                <span className="small">{i.why}</span>
                <span className="small gold">≈ {rub(i.approx_price)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

export default function Gifts() {
  const [people, setPeople] = useState<Person[]>([]);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [name, setName] = useState("");
  const [interests, setInterests] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState(false);

  const reload = useCallback(() => {
    Promise.all([api.people(), api.budget()])
      .then(([p, b]) => {
        setPeople(p);
        setBudget(b);
        setError(false);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(reload, [reload]);

  const addPerson = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.addPerson({ name: name.trim(), interests: interests.trim(), budget: Number(amount) || 0 });
    setName("");
    setInterests("");
    setAmount("");
    reload();
  };

  const pct = budget && budget.planned > 0 ? Math.min(100, Math.round((budget.spent / budget.planned) * 100)) : 0;

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Подарки</h1>
        <p className="muted">Шкатулка подарков: от идеи до момента «ах!» 💝</p>
      </header>
      {error && <p className="notice">Не удалось загрузить данные: проверьте, что бэкенд запущен.</p>}

      {budget && (
        <section className="card frame budget">
          <div><span className="stat-num">{rub(budget.spent)}</span><span className="muted small"> потрачено</span></div>
          <div><span className="stat-num">{rub(budget.remaining)}</span><span className="muted small"> осталось</span></div>
          <div><span className="stat-num">{budget.gifts_given}/{budget.gifts_total}</span><span className="muted small"> подарено</span></div>
          <span className="progress wide"><span style={{ width: `${pct}%` }} /></span>
        </section>
      )}

      <form className="card frame form-row" onSubmit={addPerson}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Кому дарим?" aria-label="Имя" />
        <input value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="Интересы: чай, книги, йога…" aria-label="Интересы" />
        <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Бюджет, ₽" inputMode="numeric" className="narrow" aria-label="Бюджет" />
        <button className="btn-gold" type="submit">Добавить</button>
      </form>

      {people.length === 0 && !error && (
        <p className="muted center">Добавьте первого человека, и начнём собирать шкатулку подарков ✨</p>
      )}
      <div className="stack">
        {people.map((p) => <PersonCard key={p.id} person={p} onChange={reload} />)}
      </div>
    </div>
  );
}
