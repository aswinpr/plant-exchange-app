import { useState } from 'react';
import { Search, Gift, Repeat, Tag, ArrowUpRight } from 'lucide-react';
import { Frond, MonsteraLeaf } from './BotanicalArt';
import { useParallax, useMagnetic } from '../hooks/useMotion';

const MODES = [
  { key: 'free', label: 'Free', Icon: Gift },
  { key: 'trade', label: 'Trade', Icon: Repeat },
  { key: 'sell', label: 'Sell', Icon: Tag },
];

const Words = ({ children, start = 0 }) =>
  children.split(' ').map((w, i) => (
    <span key={i} className="word" style={{ '--w': start + i }}>{w}&nbsp;</span>
  ));

/**
 * Props: onSearch(query), onMode(key|null)
 * Parallax: .pe-layer elements read --sy (scroll) and --mx/--my (pointer) × their own --d depth.
 */
export default function Hero({ onSearch, onMode }) {
  const [q, setQ] = useState('');
  const [mode, setMode] = useState(null);
  const ref = useParallax();
  const magnet = useMagnetic(0.25);

  const pick = (k) => {
    const next = mode === k ? null : k;
    setMode(next);
    onMode?.(next);
  };

  return (
    <section className="pe-hero" ref={ref}>
      {/* far → near, each moves at a different depth */}
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.08, right: '-4%', top: '4%', width: 'min(46vw,620px)', color: 'var(--moss-300)', '--sway': '12s' }}>
        <Frond n={26} />
      </div>
      <div className="pe-layer pe-layer--mid" style={{ '--d': 0.2, right: '14%', top: '12%', width: 'min(30vw,400px)', color: 'var(--moss-500)', '--sway': '9s', '--delay': '-3s' }}>
        <Frond n={20} />
      </div>
      <div className="pe-layer" style={{ '--d': 0.38, right: '-3%', bottom: '-6%', width: 'min(26vw,360px)', color: 'var(--moss-800)', '--sway': '11s' }}>
        <MonsteraLeaf />
      </div>
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.55, left: '-6%', top: '14%', width: 'min(18vw,240px)', color: 'var(--moss-600)', opacity: 0.55, '--sway': '10s', '--delay': '-5s' }}>
        <MonsteraLeaf />
      </div>

      <div className="pe-hero__inner">
        <h1 className="pe-hero__title">
          <span className="line"><Words>Plants find</Words></span>
          <span className="line"><Words start={2}>new</Words><em><Words start={3}>homes.</Words></em></span>
        </h1>

        <p className="pe-lead pe-hero__sub">
          Swap cuttings, give away spare pots, or sell a plant you've outgrown, with growers in your own neighbourhood.
        </p>

        <form className="pe-search" role="search" onSubmit={(e) => { e.preventDefault(); onSearch?.(q.trim()); }}>
          <Search className="lead" size={20} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search monstera, jade, curry leaf…" aria-label="Search plants" />
          <button ref={magnet} className="pe-btn" type="submit">
            Search <ArrowUpRight className="pe-btn__icon" size={16} />
          </button>
        </form>

        <div className="pe-modes" role="group" aria-label="Exchange type">
          {MODES.map(({ key, label, Icon }) => (
            <button key={key} type="button" className="pe-mode" aria-pressed={mode === key} onClick={() => pick(key)}>
              <Icon size={16} strokeWidth={2.2} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pe-scroll-cue"><i /> Scroll</div>
    </section>
  );
}
