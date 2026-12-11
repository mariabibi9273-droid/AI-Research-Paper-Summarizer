import { useState } from 'react'
import {
  Aperture, ArrowLeftRight, BookOpen, FileText, GitFork, Home, LogOut, Menu,
  Sparkles, Target, Upload,
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', icon: Home, href: '#dashboard' },
  { label: 'My Library', icon: BookOpen, href: '#library' },
  { label: 'Upload Paper', icon: Upload, href: '#upload' },
  { label: 'AI Summary', icon: Sparkles, href: '#summary' },
  { label: 'Compare', icon: ArrowLeftRight, href: '#compare' },
  { label: 'Research Gap', icon: Target, href: '#research-gap' },
  { label: 'Related Papers', icon: FileText, href: '#related' },
  { label: 'Citation Network', icon: GitFork, href: '#citations' },
]

export default function Sidebar({ active = 'Upload Paper' }) {
  const [open, setOpen] = useState(false)

  return (
    <aside className={`ll-sidebar${open ? ' is-open' : ''}`}>
      <div className="ll-brand">
        <div className="ll-brand-row">
          <div className="ll-brand-icon" aria-hidden="true">
            <Aperture size={24} />
          </div>
          <div>
            <div className="ll-brand-name">LitLens AI</div>
            <div className="ll-brand-tag">Research Smarter</div>
          </div>
        </div>
        <button
          type="button"
          className="ll-icon-btn ll-menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Menu size={22} />
        </button>
      </div>

      <nav className="ll-nav" aria-label="Main navigation">
        {navItems.map(({ label, icon: Icon, href }) => (
          <a key={label} href={href} aria-current={label === active ? 'page' : undefined}>
            <Icon size={18} aria-hidden="true" />
            {label}
          </a>
        ))}
      </nav>

      <div className="ll-user">
        <div className="ll-avatar">R</div>
        <div className="ll-user-info">
          <div className="ll-user-name">Romaisa</div>
          <div className="ll-user-mail">romaisa@example.com</div>
        </div>
        <button type="button" className="ll-icon-btn" aria-label="Log out">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  )
}
