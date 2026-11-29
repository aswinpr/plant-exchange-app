import { Link } from 'react-router-dom'
import { Sprout } from 'lucide-react'
import { Frond, MonsteraLeaf } from './BotanicalArt'
import { useParallax } from '../hooks/useMotion'

/**
 * Split-screen layout shared by Login + Register.
 * panel = { title, text, items: [{ Icon, label }] }
 */
export default function AuthShell({ panel, children }) {
  const ref = useParallax()

  return (
    <div className="pe-auth">
      <aside className="pe-auth__panel" ref={ref} aria-hidden={false}>
        <div className="pe-layer" style={{ '--d': 0.1, right: '-8%', top: '-6%', width: '78%', color: 'var(--moss-800)', '--sway': '12s' }}>
          <Frond n={26} />
        </div>
        <div className="pe-layer" style={{ '--d': 0.28, left: '-6%', bottom: '-8%', width: '52%', color: 'var(--moss-700)', opacity: 0.8, '--sway': '10s', '--delay': '-4s' }}>
          <Frond n={20} />
        </div>
        <div className="pe-layer" style={{ '--d': 0.5, right: '6%', bottom: '10%', width: '22%', color: 'var(--moss-600)', opacity: 0.55, '--sway': '9s' }}>
          <MonsteraLeaf />
        </div>

        <div className="pe-auth__copy">
          <h2 className="pe-display pe-auth__title">{panel.title}</h2>
          <p className="pe-auth__text">{panel.text}</p>
          <ul className="pe-auth__list">
            {panel.items.map(({ Icon, label }, i) => (
              <li key={label} style={{ '--i': i }}>
                <span><Icon size={17} strokeWidth={2} /></span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="pe-auth__main">
        <Link to="/" className="pe-logo pe-auth__logo" aria-label="PlantExchange home">
          <span className="pe-logo__mark"><Sprout size={17} strokeWidth={2.2} /></span>
          PlantExchange
        </Link>
        <div className="pe-auth__form">{children}</div>
      </main>
    </div>
  )
}