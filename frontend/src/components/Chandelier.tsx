/** Хрустальная люстра — inline SVG, покачивается и мерцает. */
export default function Chandelier() {
  const arms = [-60, -30, 0, 30, 60];
  return (
    <svg className="chandelier" viewBox="0 0 200 130" aria-hidden>
      <line x1="100" y1="0" x2="100" y2="30" className="ch-chain" />
      <circle cx="100" cy="36" r="8" className="ch-gold" />
      <path d="M30 62 Q100 100 170 62" className="ch-arm" />
      {arms.map((dx, i) => {
        const x = 100 + dx * 1.15;
        const y = 62 + (Math.abs(dx) < 1 ? 19 : Math.abs(dx) < 40 ? 15 : 3);
        return (
          <g key={dx}>
            <rect x={x - 3} y={y - 16} width="6" height="14" rx="1" className="ch-candle" />
            <ellipse cx={x} cy={y - 21} rx="3" ry="5" className="ch-flame" style={{ animationDelay: `${i * 0.3}s` }} />
            <path d={`M${x} ${y} l-5 10 l5 12 l5 -12 z`} className="ch-crystal" />
          </g>
        );
      })}
      <path d="M92 44 L100 112 L108 44" className="ch-arm" />
      <path d="M94 112 l6 12 l6 -12 z" className="ch-crystal" />
    </svg>
  );
}
