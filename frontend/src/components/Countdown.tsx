import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // target без часового пояса → местное время пользователя
  const diff = new Date(target).getTime() - now;
  if (diff <= 0) {
    return <div className="countdown-done">🎆 С Новым годом! Bonne Année! 🥂</div>;
  }
  const s = Math.floor(diff / 1000);
  const parts = [
    { v: Math.floor(s / 86400), l: "дней" },
    { v: Math.floor((s % 86400) / 3600), l: "часов" },
    { v: Math.floor((s % 3600) / 60), l: "минут" },
    { v: s % 60, l: "секунд" },
  ];
  return (
    <div className="countdown" role="timer" aria-live="off">
      {parts.map((p, i) => (
        <div key={p.l} className="countdown-cell">
          <span className="countdown-num">{i === 0 ? p.v : pad(p.v)}</span>
          <span className="countdown-label">{p.l}</span>
        </div>
      ))}
    </div>
  );
}
