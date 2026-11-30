import { useMemo } from "react";

/** Падающее золотое конфетти — чистый CSS, без библиотек. */
export default function Confetti({ count = 28 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 12,
        duration: 9 + Math.random() * 9,
        size: 4 + Math.random() * 6,
        shape: i % 3,
      })),
    [count],
  );
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className={`confetti-piece shape-${p.shape}`}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.shape === 1 ? p.size * 2 : p.size,
            animationDelay: `-${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
