import { useState } from 'react'

// ---------- Inline SVG icons ----------
const LogoMark = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" className="shrink-0">
    <rect width="36" height="36" rx="10" fill="#2563eb" />
    <path
      d="M10 12c0-1.1 0.9-2 2-2h4c1.1 0 2 0.9 2 2v4c0 1.1-0.9 2-2 2h-4c-1.1 0-2-0.9-2-2z"
      fill="#10b981"
    />
    <path d="M18 24c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z" fill="#fff" opacity="0.9" />
  </svg>
)

const NavIcon = ({ children, className = '' }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={`shrink-0 ${className}`}>
    {children}
  </svg>
)

const HomeIcon = () => (
  <NavIcon>
    <path d="M10 2l6 6v4h-4v6h-2v-6H4v-4l6-6z" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)
const HomeIconActive = () => (
  <NavIcon>
    <path d="M10 2l6 6v4h-4v6h-2v-6H4v-4l6-6z" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)

const LibraryIcon = () => (
  <NavIcon>
    <rect x="3" y="6" width="14" height="12" stroke="#64748b" strokeWidth="1.4" rx="1" />
    <path d="M3 6h14" stroke="#64748b" strokeWidth="1.4" />
  </NavIcon>
)
const LibraryIconActive = () => (
  <NavIcon>
    <rect x="3" y="6" width="14" height="12" stroke="#fff" strokeWidth="1.4" rx="1" />
    <path d="M3 6h14" stroke="#fff" strokeWidth="1.4" />
  </NavIcon>
)

const UploadIcon = () => (
  <NavIcon>
    <path d="M10 4v12M10 4l3 3m-3 3-3 3" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)
const UploadIconActive = () => (
  <NavIcon>
    <path d="M10 4v12M10 4l3 3m-3 3-3 3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)

const SparklesIcon = () => (
  <NavIcon className="text-litlens-primary">
    <path d="M12 2l1 4h4l-3 2 1 4-3-2-3 2 1-4-3-2h4z" stroke="#6d28d9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)
const SparklesIconActive = () => (
  <NavIcon className="text-white">
    <path d="M12 2l1 4h4l-3 2 1 4-3-2-3 2 1-4-3-2h4z" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)

const CompareIcon = () => (
  <NavIcon>
    <path d="M4 10l6 6 6-6" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)

const ResearchIcon = () => (
  <NavIcon>
    <circle cx="10" cy="10" r="6" stroke="#64748b" strokeWidth="1.4" />
    <path d="M10 4v12M4 10h12" stroke="#64748b" strokeWidth="1.4" strokeLinecap="round" />
  </NavIcon>
)

const RelatedIcon = () => (
  <NavIcon>
    <rect x="3" y="3" width="14" height="14" stroke="#64748b" strokeWidth="1.4" rx="1" />
    <path d="M3 10h14M10 3v14" stroke="#64748b" strokeWidth="1.4" />
  </NavIcon>
)

const CitationIcon = () => (
  <NavIcon>
    <circle cx="5" cy="5" r="2" stroke="#64748b" strokeWidth="1.4" fill="#64748b" />
    <circle cx="10" cy="8" r="2" stroke="#64748b" strokeWidth="1.4" fill="#64748b" />
    <circle cx="15" cy="5" r="2" stroke="#64748b" strokeWidth="1.4" fill="#64748b" />
    <path d="M5 5c1.1 1.1 5 5 10 0" stroke="#64748b" strokeWidth="1.4" strokeLinecap="round" />
  </NavIcon>
)

const WarningIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M13 2l9 16h-18z" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 8v2M13 16v2" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const TargetIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <circle cx="13" cy="13" r="10" stroke="#6d28d9" strokeWidth="1.6" />
    <circle cx="13" cy="13" r="5" stroke="#6d28d9" strokeWidth="1.6" />
    <path d="M13 3v2M13 21v2M3 13h2M21 13h2" stroke="#6d28d9" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const BrainIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M13 4c-4 0-6 3-6 6s2 6 6 6 6-3 6-6-2-6-6-6zM8 10c-1.5 0-2-1-2-2s0.5-2 2-2M18 10c1.5 0 2-1 2-2s-0.5-2-2-2M8 16c-1.5 0-2 1-2 2s0.5 2 2 2M18 16c1.5 0 2 1 2 2s-0.5 2-2 2" stroke="#6d28d9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ResultsIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M6 20h2v-6h2v-4h2v-2h2v-8h2" stroke="#6d28d9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 20l2-2M10 14l2-2M12 10l2-2M14 8l2-2" stroke="#6d28d9" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="2" y="2" width="12" height="12" stroke="#94a3b8" strokeWidth="1.2" rx="1.5" />
    <path d="M7 2v2M9 2v2" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

const BookmarkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M6 16V8.5L9 12.5 12 8.5V16z" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="m9 7-3 3 3 3" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M12 6l-2 2-5 1 1-5 2-2zM7 10l3-3" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// ---------- Nav item ----------
const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', Icon: HomeIcon, ActiveIcon: HomeIconActive },
  { key: 'library', label: 'My Library', Icon: LibraryIcon, ActiveIcon: LibraryIconActive },
  { key: 'upload', label: 'Upload Paper', Icon: UploadIcon, ActiveIcon: UploadIconActive },
  { key: 'summary', label: 'AI Summary', Icon: SparklesIcon, ActiveIcon: SparklesIconActive },
  { key: 'compare', label: 'Compare', Icon: CompareIcon },
  { key: 'gap', label: 'Research Gap', Icon: ResearchIcon },
  { key: 'related', label: 'Related Papers', Icon: RelatedIcon },
  { key: 'citation', label: 'Citation Network', Icon: CitationIcon },
]

const NavItem = ({ item, active, onSelect }) => {
  const Comp = active ? item.ActiveIcon || item.Icon : item.Icon
  return (
    <button
      className={`flex items-center gap-3 px-5 py-3.5 text-left rounded-xl transition-all ${
        active
          ? 'bg-litlens-primary text-white shadow-lg'
          : 'text-litlens-textMuted hover:bg-white/5 hover:text-white'
      }`}
      onClick={() => onSelect(item.key)}
    >
      <Comp />
      <span className="text-sm font-medium">{item.label}</span>
    </button>
  )
}

// ---------- Card ----------
const Card = ({ title, Icon, colorClass, children }) => (
  <section className="rounded-2xl bg-litlens-card border border-litlens-cardBorder p-5 shadow-card">
    <div className="flex items-center gap-2.5 mb-3">
      <span className={`shrink-0 ${colorClass}`}>{Icon}</span>
      <h3 className="text-lg font-semibold text-litlens-textDark">{title}</h3>
    </div>
    <ul className="list-disc list-inside space-y-1.5 text-sm text-litlens-textDark leading-relaxed">
      {children}
    </ul>
  </section>
)

export default function App() {
  const [activeNav, setActiveNav] = useState('summary')

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ---------- Sidebar ---------- */}
      <aside className="flex-shrink-0 w-64 bg-litlens-sidebar border-r border-white/5 shadow-sidebar flex flex-col">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/5">
          <LogoMark />
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">LitLens AI</h1>
            <p className="text-xs text-litlens-textMuted">Research Smarter</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.key}
              item={item}
              active={activeNav === item.key}
              onSelect={setActiveNav}
            />
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Romaija"
                alt="Romaija"
                className="w-10 h-10 rounded-full border border-white/10"
              />
              <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-litlens-sidebar" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Romaija</p>
              <button className="flex items-center gap-1 text-xs text-litlens-textMuted hover:text-white transition-colors">
                <EditIcon />
                <span>Edit profile</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ---------- Main ---------- */}
      <main className="flex-1 flex flex-col overflow-hidden bg-litlens-main">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-litlens-main/60 backdrop-blur z-10 flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 min-w-0">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-litlens-textMuted">🔍</span>
              <input
                type="text"
                placeholder="Search papers, authors..."
                className="w-full px-4 py-2 pl-10 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-litlens-textMuted focus:outline-none focus:border-litlens-primary transition-colors"
              />
            </div>
            <div className="flex items-center gap-3 ml-2">
              <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-litlens-textMuted hover:text-white transition-colors" aria-label="Notifications">
                🔔
              </button>
              <div className="w-9 h-9 rounded-full bg-litlens-primary flex items-center justify-center text-white font-semibold text-sm shadow-md">
                R
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-6">
            <button className="flex items-center gap-1 text-sm text-litlens-textMuted hover:text-white transition-colors">
              <ChevronLeftIcon />
              <span>AI Summary</span>
            </button>
          </div>

          {/* Paper header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-1 leading-tight">
              Deep Learning for Healthcare Analytics: A Transformer-Based Approach
            </h2>
            <p className="text-sm text-litlens-textMuted">
              Authors: Zhang et al. (2024) &bull; Published in IEEE Healthcare Informatics &bull; 12 pages
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left column: Problem + Methodology */}
            <div className="flex flex-col gap-6 lg:w-1/2">
              <Card
                title="Problem"
                Icon={WarningIcon}
                colorClass="text-amber-500"
              >
                <li>Scaling AI models in healthcare is computationally expensive and slow</li>
                <li>Current methods lack efficiency for real-time clinical analysis</li>
              </Card>
              <Card
                title="Methodology"
                Icon={BrainIcon}
                colorClass="text-purple-500"
              >
                <li>Proposed transformer architecture with attention optimization layers</li>
                <li>Trained on 50k anonymized clinical records using federated learning</li>
                <li>Optimized using model pruning and quantization techniques</li>
              </Card>
            </div>

            {/* Right column: Objectives + Results */}
            <div className="flex flex-col gap-6 lg:w-1/2">
              <Card
                title="Objectives"
                Icon={TargetIcon}
                colorClass="text-purple-600"
              >
                <li>Develop a more efficient transformer-based model for healthcare data</li>
                <li>Reduce model latency while maintaining high diagnostic accuracy</li>
              </Card>
              <Card
                title="Results"
                Icon={ResultsIcon}
                colorClass="text-purple-600"
              >
                <li>Achieved 94% accuracy on diagnosis prediction task</li>
                <li>42% faster inference time vs baseline models</li>
                <li>Reduced computational cost by 38%</li>
              </Card>
            </div>
          </div>

          {/* AI Summary section */}
          <section className="mt-8 rounded-2xl bg-litlens-sidebar border border-white/10 p-6 shadow-card">
            <div className="flex items-center gap-2.5 mb-4">
              <SparklesIconActive />
              <h3 className="text-xl font-bold text-white">AI Summary</h3>
              <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-litlens-primary text-white text-xs font-medium border border-white/20">
                Generated &bull; Just now
              </span>
            </div>
            <p className="text-sm text-litlens-textMuted leading-relaxed mb-5">
              This paper introduces a transformer-based model optimized for healthcare analytics, addressing
              computational inefficiency in existing clinical AI systems. The approach leverages federated learning
              and model compression to improve speed and accuracy, showing strong promise for real-world healthcare
              applications while highlighting the need for further testing on diverse patient datasets.
            </p>
            <button className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-litlens-primary text-white text-sm font-semibold rounded-xl hover:bg-litlens-primaryHover transition-all shadow-lg shadow-litlens-primary/25">
              <BookmarkIcon /> Save to Library
            </button>
          </section>
        </div>
      </main>
    </div>
  )
}
