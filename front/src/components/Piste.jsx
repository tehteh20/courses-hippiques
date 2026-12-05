// Décor de fond : les couloirs d'une piste ovale, tracés en fines lignes dorées
export default function Piste() {
  const couloirs = [0, 1, 2, 3, 4, 5];
  return (
    <svg className="piste" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {couloirs.map((i) => {
        const marge = 60 + i * 34;
        return (
          <rect
            key={i}
            x={marge + 220}
            y={marge}
            width={1200 - 2 * marge}
            height={600 - 2 * marge + 260}
            rx={(600 - 2 * marge + 260) / 2}
            fill="none"
            stroke="#d9ad45"
            strokeOpacity={0.22 - i * 0.03}
            strokeWidth="1.5"
          />
        );
      })}
      {/* poteau d'arrivée */}
      <line x1="840" y1="20" x2="840" y2="300" stroke="#d9ad45" strokeOpacity="0.25" strokeWidth="3" strokeDasharray="10 8" />
    </svg>
  );
}
