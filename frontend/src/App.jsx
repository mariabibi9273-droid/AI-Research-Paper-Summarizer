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

// ---------- Warning/Icon components for cards ----------
const WarningIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M13 2l9 16h-18z" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 8v2M13 16v2" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const BrainIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M13 4c-4 0-6 3-6 6s2 6 6 6 6-3 6-6-2-6-6-6zM8 10c-1.5 0-2-1-2-2s0.5-2 2-2M18 10c1.5 0 2-1 2-2s-0.5-2-2-2M8 16c-1.5 0-2 1-2 2s0.5 2 2 2M18 16c1.5 0 2 1 2 2s-0.5 2-2 2" stroke="#6d28d9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TargetIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <circle cx="13" cy="13" r="10" stroke="#6d28d9" strokeWidth="1.6" />
    <circle cx="13" cy="13" r="5" stroke="#6d28d9" strokeWidth="1.6" />
    <path d="M13 3v2M13 21v2M3 13h2M21 13h2" stroke="#6d28d9" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const ResultsIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M6 20h2v-6h2v-4h2v-2h2v-8h2" stroke="#6d28d9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 20l2-2M10 14l2-2M12 10l2-2M14 8l2-2" stroke="#6d28d9" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const BookmarkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M6 16V8.5L9 12.5 12 8.5V16z" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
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

// ---------- Card ----------
const Card = ({ title, Icon, iconBg, iconClass, children }) => (
  <section className="card">
    <div className="card-header">
      <span className={`card-icon ${iconClass}`} style={{ backgroundColor: iconBg }}>{Icon}</span>
      <h3 className="card-title">{title}</h3>
    </div>
    <ul>
      {children}
    </ul>
  </section>
)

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
const CitationNode = ({ label, cx, cy, r, isCentral }) => (
  <g className="citation-node-group">
    <line
      x1={cx}
      y1={cy}
      x2={250}
      y2={250}
      stroke="#6d28d9"
      strokeWidth="1.5"
      opacity="0.5"
    />
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={isCentral ? '#6d28d9' : '#ffffff'}
      stroke={isCentral ? '#8b5cf6' : '#cbd5e1'}
      strokeWidth={isCentral ? 3 : 2}
    />
    <text
      x={cx}
      y={cy}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={isCentral ? '#ffffff' : '#0f172a'}
      fontSize={isCentral ? 13 : 8.5}
      fontWeight={isCentral ? 700 : 600}
      pointerEvents="none"
    >
      {label}
    </text>
  </g>
)

// ---------- Screen: AI Summary ----------
const SummaryScreen = () => (
  <section className="screen-panel">
    <div className="panel-header">
      <div className="screen-actions">
        <span className="screen-badge">Generated • Just now</span>
      </div>
      <h2 className="panel-title">Deep Learning for Healthcare Analytics: A Transformer-Based Approach</h2>
      <p className="panel-subtitle">
        Authors: Zhang et al. (2024) • Published in IEEE Healthcare Informatics • 12 pages
      </p>
    </div>

    <div className="cards-grid">
      <div className="card-column">
        <Card title="Problem" Icon={WarningIcon} iconBg="#fef3c7" iconClass="problem-icon">
          <li>Scaling AI models in healthcare is computationally expensive and slow</li>
          <li>Current methods lack efficiency for real-time clinical analysis</li>
        </Card>
        <Card title="Methodology" Icon={BrainIcon} iconBg="#e9d5ff" iconClass="methodology-icon">
          <li>Proposed transformer architecture with attention optimization layers</li>
          <li>Trained on 50k anonymized clinical records using federated learning</li>
          <li>Optimized using model pruning and quantization techniques</li>
        </Card>
      </div>

      <div className="card-column">
        <Card title="Objectives" Icon={TargetIcon} iconBg="#e9d5ff" iconClass="objectives-icon">
          <li>Develop a more efficient transformer-based model for healthcare data</li>
          <li>Reduce model latency while maintaining high diagnostic accuracy</li>
        </Card>
        <Card title="Results" Icon={ResultsIcon} iconBg="#e9d5ff" iconClass="results-icon">
          <li>Achieved 94% accuracy on diagnosis prediction task</li>
          <li>42% faster inference time vs baseline models</li>
          <li>Reduced computational cost by 38%</li>
        </Card>
      </div>
    </div>

    <div className="ai-summary">
      <div className="ai-header">
        <SparklesIconActive />
        <h3 className="ai-title">AI Summary</h3>
        <span className="ai-badge">Generated • Just now</span>
      </div>
      <p className="ai-text">
        This paper introduces a transformer-based model optimized for healthcare analytics, addressing
        computational inefficiency in existing clinical AI systems. The approach leverages federated learning
        and model compression to improve speed and accuracy, showing strong promise for real-world healthcare
        applications while highlighting the need for further testing on diverse patient datasets.
      </p>
      <button className="save-btn">
        <BookmarkIcon /> Save to Library
      </button>
    </div>
  </section>
)

// ---------- Screen: Related Papers & Citation Network ----------
const RelatedPapersScreen = () => {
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
    <section className="screen-panel">
      <div className="panel-header">
        <div className="page-breadcrumb">
          <button className="breadcrumb-btn">
            <ChevronLeftIcon />
            <span>AI Summary</span>
          </button>
        </div>
        <h2 className="panel-title">Related Papers & Citation Network</h2>
        <p className="panel-subtitle">
          Explore papers related to your research and their citation connections.
        </p>
      </div>

      <div className="network-grid">
        <div className="card-column">
          <div className="panel related-papers-panel">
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
          </div>
        </div>

        <div className="card-column">
          <div className="panel citation-network-panel">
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
              <svg width="100%" height="340" viewBox="0 0 500 500" className="network-svg">
                <defs>
                  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="8" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <CitationNode label="Deep Learning" cx={250} cy={250} r={45} isCentral />
                <CitationNode label="AI in Medicine" cx={383} cy={144} r={50} />
                <CitationNode label="Healthcare Data ML" cx={416} cy={288} r={50} />
                <CitationNode label="Clinical NLP Methods" cx={324} cy={403} r={50} />
                <CitationNode label="Disease Prediction Models" cx={176} cy={403} r={50} />
                <CitationNode label="Biomedical Transformers" cx={84} cy={288} r={50} />
                <CitationNode label="Medical Imaging DL" cx={117} cy={144} r={50} />
                <CitationNode label="Explainable AI Health" cx={250} cy={80} r={50} />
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
          </div>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [activeNav, setActiveNav] = useState('summary')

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
          {/* Conditional rendering based on activeNav */}
          {activeNav === 'summary' && <SummaryScreen />}
          {activeNav === 'related' && <RelatedPapersScreen />}
          {activeNav === 'citation' && <RelatedPapersScreen />}
          {activeNav === 'dashboard' && <div className="empty-state">Dashboard coming soon</div>}
          {activeNav === 'library' && <div className="empty-state">My Library coming soon</div>}
          {activeNav === 'upload' && <div className="empty-state">Upload Paper coming soon</div>}
          {activeNav === 'compare' && <div className="empty-state">Compare coming soon</div>}
          {activeNav === 'gap' && <div className="empty-state">Research Gap coming soon</div>}
        </div>
      </main>
    </div>
  )
}
