// Logo de l'application : un fer à cheval vert sur un badge doré + le nom "Galop".
// Dessiné en SVG (du code, pas une image) : net à toutes les tailles.

export function LogoMarque({ taille = 40 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="galop-or" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6c35c" />
          <stop offset="1" stopColor="#b8862b" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#galop-or)" />
      {/* le fer : deux branches reliées par un arc */}
      <path d="M11.5 11v9a8.5 8.5 0 0 0 17 0v-9" fill="none" stroke="#0f2e22" strokeWidth="5" />
      {/* les talons du fer */}
      <rect x="8.3" y="8" width="6.4" height="3.4" rx="1.3" fill="#0f2e22" />
      <rect x="25.3" y="8" width="6.4" height="3.4" rx="1.3" fill="#0f2e22" />
      {/* les trous des clous */}
      {[[11.5, 14.5], [11.5, 19.5], [14, 26], [26, 26], [28.5, 19.5], [28.5, 14.5]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1" fill="#d9ad45" />
      ))}
    </svg>
  );
}

export default function Logo({ taille = 40 }) {
  return (
    <span className="logo">
      <LogoMarque taille={taille} />
      <span className="logo-texte">
        <strong>Galop</strong>
        <small>Courses hippiques</small>
      </span>
    </span>
  );
}
