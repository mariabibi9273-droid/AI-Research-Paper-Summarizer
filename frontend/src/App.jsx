import { useState } from 'react'
import './index.css'

// ---------- Inline SVG icons ----------
const LogoMark = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
    <rect width="36" height="36" rx="10" fill="#2563eb" />
    <path
      d="M10 12c0-1.1 0.9-2 2-2h4c1.1 0 2 0.9 2 2v4c0 1.1-0.9 2-2 2h-4c-1.1 0-2-0.9-2-2z"
      fill="#10b981"
    />
    <path d="M18 24c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z" fill="#fff" opacity="0.9" />
  </svg>
)

const NavIcon = ({ children }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">{children}</svg>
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
  <NavIcon className="sparkles-icon">
    <path d="M12 2l1 4h4l-3 2 1 4-3-2-3 2 1-4-3-2h4z" stroke="#6d28d9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </NavIcon>
)
const SparklesIconActive = () => (
  <NavIcon>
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
const RelatedIconActive = () => (
  <NavIcon>
    <rect x="3" y="3" width="14" height="14" stroke="#fff" strokeWidth="1.4" rx="1" />
    <path d="M3 10h14M10 3v14" stroke="#fff" strokeWidth="1.4" />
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
const CitationIconActive = () => (
  <NavIcon>
    <circle cx="5" cy="5" r="2" stroke="#fff" strokeWidth="1.4" fill="#fff" />
    <circle cx="10" cy="8" r="2" stroke="#fff" strokeWidth="1.4" fill="#fff" />
    <circle cx="15" cy="5" r="2" stroke="#fff" strokeWidth="1.4" fill="#fff" />
    <path d="M5 5c1.1 1.1 5 5 10 0" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
  </NavIcon>
)

const ExternalLinkIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M5 3h6v6M5 9l4-4" stroke="#6d28d9" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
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
  { key: 'related', label: 'Related Papers', Icon: RelatedIcon, ActiveIcon: RelatedIconActive },
  { key: 'citation', label: 'Citation Network', Icon: CitationIcon, ActiveIcon: CitationIconActive },
]

const NavItem = ({ item, active, onSelect }) => {
  const Comp = active ? item.ActiveIcon || item.Icon : item.Icon
  return (
    <button
      className={`nav-item ${active ? 'active' : 'inactive'}`}
      onClick={() => onSelect(item.key)}
    >
      <Comp />
      <span>{item.label}</span>
    </button>
  )
}

// ---------- Paper card ----------
const PaperCard = ({ title, authors, tags, onView }) => (
  <article className="paper-card">
    <div className="paper-content">
      <h4 className="paper-title">{title}</h4>
      <p className="paper-meta">{authors}</p>
      <div className="paper-tags">
        {tags.map((tag, i) => (
          <span key={i} className="paper-tag">{tag}</span>
        ))}
      </div>
    </div>
    <button className="view-paper-btn" onClick={onView}>
      View Paper <ExternalLinkIcon />
    </button>
  </article>
)

// ---------- Citation node ----------
const CitationNode = ({ label, x, y, isCentral }) => (
  <g className="citation-node-group">
    <line
      x1={isCentral ? 250 : x}
      y1={isCentral ? 250 : y}
      x2={isCentral ? x : 250}
      y2={isCentral ? y : 250}
      stroke="#6d28d9"
      strokeWidth="1.5"
      opacity="0.6"
    />
    <g transform={`translate(${x},${y})`}>
      <rect
        x={isCentral ? -60 : -75}
        y={isCentral ? -20 : -14}
        width={isCentral ? 120 : 150}
        height={isCentral ? 40 : 28}
        rx={isCentral ? 20 : 14}
        fill={isCentral ? '#6d28d9' : '#ffffff'}
        stroke={isCentral ? '#8b5cf6' : '#e2e8f0'}
        strokeWidth={isCentral ? 2 : 1}
        filter={isCentral ? 'url(#glow)' : 'none'}
      />
      <text
        x={isCentral ? 0 : -75 + 5}
        y={isCentral ? 0 : -14 + 18}
        textAnchor={isCentral ? 'middle' : 'start'}
        fill={isCentral ? '#ffffff' : '#0f172a'}
        fontSize={isCentral ? 14 : 12}
        fontWeight={isCentral ? 700 : 500}
        pointerEvents="none"
      >
        {label}
      </text>
    </g>
  </g>
)

export default function App() {
  const [activeNav, setActiveNav] = useState('related')

  const papers = [
    {
      title: 'Deep Learning for Healthcare Analytics',
      authors: 'Smith, J., Patel, R., & Lee, K. • 2024 • Nature Medicine',
      tags: ['Healthcare AI', 'Deep Learning', 'Diagnostics'],
    },
    {
      title: 'AI Applications in Medical Diagnosis',
      authors: 'Chen, L., Kumar, A., & Zhao, Y. • 2023 • IEEE Transactions',
      tags: ['Medical Imaging', 'AI Detection', 'Classification'],
    },
    {
      title: 'Machine Learning for Disease Prediction',
      authors: 'Brown, T., Garcia, M. • 2023 • Springer Health',
      tags: ['Predictive Modeling', 'Risk Assessment'],
    },
    {
      title: 'Transformer Models in Biomedical NLP',
      authors: 'Williams, R., & Kim, H. • 2022 • ACL Conference',
      tags: ['NLP', 'Biomedical', 'Transformers'],
    },
  ]

  return (
    <div className="app">
      {/* ---------- Sidebar ---------- */}
      <aside className="sidebar">
        <div className="brand">
          <LogoMark />
          <div className="brand-info">
            <h1>LitLens AI</h1>
            <p>Research Smarter</p>
          </div>
        </div>

        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.key}
              item={item}
              active={activeNav === item.key}
              onSelect={setActiveNav}
            />
          ))}
        </nav>

        <div className="profile-section">
          <div className="profile-row">
            <div className="profile-avatar">
              R
              <div className="profile-online" />
            </div>
            <div className="profile-info">
              <p>Romaija</p>
            </div>
          </div>
          <button className="edit-btn">
            <EditIcon />
            <span>Edit profile</span>
          </button>
        </div>
      </aside>

      {/* ---------- Main ---------- */}
      <main className="main">
        {/* Header */}
        <header className="header">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search papers, authors..."
              className="search-input"
            />
          </div>
          <div className="header-actions">
            <button className="notification-btn" aria-label="Notifications">
              🔔
            </button>
            <div className="user-avatar">R</div>
          </div>
        </header>

        {/* Scrollable content */}
        <div className="content">
          {/* Page header */}
          <div className="page-header">
            <div className="page-breadcrumb">
              <button className="breadcrumb-btn">
                <ChevronLeftIcon />
                <span>AI Summary</span>
              </button>
            </div>
            <div className="page-title-wrapper">
              <h2 className="page-title">Related Papers & Citation Network</h2>
              <p className="page-subtitle">
                Explore papers related to your research and their citation connections.
              </p>
            </div>
          </div>

          {/* Two column layout */}
          <div className="network-grid">
            {/* Left: Related Papers */}
            <section className="panel related-papers-panel">
              <div className="panel-header">
                <h3 className="panel-title">Related Papers</h3>
                <span className="panel-count">4 papers found</span>
              </div>
              <div className="paper-list">
                {papers.map((paper, i) => (
                  <PaperCard
                    key={i}
                    title={paper.title}
                    authors={paper.authors}
                    tags={paper.tags}
                    onView={() => alert(`Opening: ${paper.title}`)}
                  />
                ))}
              </div>
            </section>

            {/* Right: Citation Network */}
            <section className="panel citation-network-panel">
              <div className="panel-header">
                <div className="panel-icon">
                  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                    <circle cx="13" cy="13" r="10" stroke="#6d28d9" strokeWidth="1.6" />
                    <circle cx="13" cy="13" r="5" stroke="#6d28d9" strokeWidth="1.6" />
                    <path d="M13 3v2M13 21v2M3 13h2M21 13h2" stroke="#6d28d9" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <h3 className="panel-title">Citation Network</h3>
                  <p className="panel-subtitle">
                    Citation connections for: Deep Learning for Healthcare Analytics (2024)
                  </p>
                </div>
              </div>

              <div className="network-visualizer">
                <svg
                  width="100%"
                  height="340"
                  viewBox="0 0 500 500"
                  className="network-svg"
                >
                  <defs>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="8" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Central node */}
                  <CitationNode label="Deep Learning for Healthcare Analytics (2024)" x={250} y={250} isCentral />

                  {/* Surrounding nodes */}
                  <CitationNode label="AI in Medicine (2023)" x={330} y={130} />
                  <CitationNode label="Healthcare Data ML (2024)" x={420} y={210} />
                  <CitationNode label="Clinical NLP Methods (2023)" x={430} y={320} />
                  <CitationNode label="Disease Prediction Models (2022)" x={400} y={430} />
                  <CitationNode label="Biomedical Transformers (2022)" x={280} y={460} />
                  <CitationNode label="Medical Imaging DL (2023)" x={150} y={430} />
                  <CitationNode label="Explainable AI Health (2024)" x={80} y={320} />
                </svg>

                <div className="network-stats">
                  <span className="stat-item">
                    <span className="stat-dot related" /> Nodes: 7
                  </span>
                  <span className="stat-separator">•</span>
                  <span className="stat-item">
                    <span className="stat-dot cited" /> Connections: 12
                  </span>
                </div>

                <div className="network-legend">
                  <label className="legend-item">
                    <input type="radio" name="legend" defaultChecked /> Related Paper
                  </label>
                  <label className="legend-item">
                    <input type="radio" name="legend" /> Cited Work
                  </label>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}