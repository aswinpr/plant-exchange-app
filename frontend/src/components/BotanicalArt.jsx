// Hand-built botanical SVG illustrations — no emoji, no stock assets.
// <Frond/> is procedurally generated so every layer in the hero looks different.

export function frondLeaflets(n = 22, len = 100) {
  // quadratic curve for the rachis: M 100 400 Q 60 220 150 40
  const out = [];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const x = (1 - t) ** 2 * 100 + 2 * (1 - t) * t * 60 + t ** 2 * 150;
    const y = (1 - t) ** 2 * 400 + 2 * (1 - t) * t * 220 + t ** 2 * 40;
    const dx = 2 * (1 - t) * (60 - 100) + 2 * t * (150 - 60);
    const dy = 2 * (1 - t) * (220 - 400) + 2 * t * (40 - 220);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const l = len * Math.sin(Math.PI * (1 - t * 0.92)) * 0.9 + 14;
    out.push({ x, y, ang, l, i });
  }
  return out;
}

export function Frond({ fill = 'currentColor', n = 22, ...rest }) {
  const leaflets = frondLeaflets(n);
  return (
    <svg viewBox="0 0 260 420" fill="none" aria-hidden="true" {...rest}>
      <path d="M100 400 Q60 220 150 40" stroke={fill} strokeWidth="3" strokeLinecap="round" />
      {leaflets.map(({ x, y, ang, l, i }) =>
        [-1, 1].map((s) => (
          <g key={`${i}${s}`} transform={`translate(${x} ${y}) rotate(${ang + s * 62})`}>
            <ellipse className="frond-leaf" style={{ '--k': i }} cx={l / 2} cy="0" rx={l / 2} ry={l * 0.13} fill={fill} />
          </g>
        ))
      )}
    </svg>
  );
}

export function MonsteraLeaf({ fill = 'currentColor', ...rest }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" {...rest}>
      <path
        fill={fill}
        d="M100 190C60 180 14 150 10 98 8 60 36 22 76 14c10-2 18 2 22 10 4-8 12-12 22-10 40 8 68 46 66 84-4 52-50 82-86 92zM100 172c4-30 2-60-6-86M100 172c20-24 40-44 60-52M100 172c-20-24-40-44-60-52"
      />
      <g stroke="rgba(0,0,0,.18)" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M100 176V40M100 150L58 110M100 150l42-40M100 112L66 76M100 112l34-36" />
      </g>
      <g fill="var(--lichen, #e6ebde)">
        <ellipse cx="62" cy="96" rx="9" ry="4" transform="rotate(-30 62 96)" />
        <ellipse cx="138" cy="96" rx="9" ry="4" transform="rotate(30 138 96)" />
        <ellipse cx="70" cy="132" rx="8" ry="3.5" transform="rotate(-20 70 132)" />
        <ellipse cx="130" cy="132" rx="8" ry="3.5" transform="rotate(20 130 132)" />
      </g>
    </svg>
  );
}

export function Sprig({ ...rest }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" {...rest}>
      <path d="M60 112V44" />
      <path d="M60 44C60 24 46 14 30 12c0 18 12 30 30 32z" />
      <path d="M60 44C60 24 74 14 90 12c0 18-12 30-30 32z" />
      <path d="M60 80C60 64 50 56 38 54c0 14 8 24 22 26z" />
      <path d="M60 80c0-16 10-24 22-26 0 14-8 24-22 26z" />
    </svg>
  );
}
