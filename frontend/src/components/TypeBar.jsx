import { Sprout } from 'lucide-react';

export const PLANT_TYPES = ['All', 'Tropical', 'Succulent', 'Herb', 'Vine', 'Flowering', 'Fern', 'Palm', 'Cactus'];

/** Sticky pill filter bar — replaces your chip row */
export function TypeBar({ value, onChange }) {
  return (
    <div className="pe-bar">
      <div className="pe-bar__inner" role="tablist" aria-label="Plant type">
        {PLANT_TYPES.map((t) => (
          <button key={t} role="tab" aria-selected={value === t} className={`pe-chip ${value === t ? 'is-active' : ''}`} onClick={() => onChange(t)}>
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Slow ticker of plant names between hero and grid */
export function Marquee({ items = PLANT_TYPES.slice(1) }) {
  const row = (
    <span>
      {items.map((t) => (
        <span key={t} style={{ gap: 56 }}>{t}<Sprout size={22} /></span>
      ))}
    </span>
  );
  return (
    <div className="pe-marquee" aria-hidden="true">
      <div className="pe-marquee__track">{row}{row}</div>
    </div>
  );
}
