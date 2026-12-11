import { useEffect, useRef, useState } from 'react'
import logo from '../images/litlens-logo.png'
import './index.css'

// ---------- Inline SVG icons ----------
const NavIcon = ({ active, children }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="#ffffff"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
)

const HomeIcon = ({ active }) => (
  <NavIcon active={active}>
    <path d="M3 8.5 10 3l7 5.5V17a1 1 0 0 1-1 1h-3.5v-5h-5v5H4a1 1 0 0 1-1-1z" />
  </NavIcon>
)

const LibraryIcon = ({ active }) => (
  <NavIcon active={active}>
    <path d="M10 5.5C8.8 4.6 7.4 4.2 5.5 4.2H4v11h2c1.7 0 3 .4 4 1.3 1-.9 2.3-1.3 4-1.3h2v-11h-1.5c-1.9 0-3.3.4-4.5 1.3z" />
    <path d="M10 5.5v11" />
  </NavIcon>
)

const UploadIcon = ({ active }) => (
  <NavIcon active={active}>
    <path d="M8.2 11.8 11.8 8.2" />
    <path d="M9 6.5 10.3 5.2a3.2 3.2 0 0 1 4.5 4.5L13.5 11" />
    <path d="M11 13.5l-1.3 1.3a3.2 3.2 0 0 1-4.5-4.5L6.5 9" />
  </NavIcon>
)

const SparklesIcon = ({ active }) => (
  <NavIcon active={active}>
    <path d="M9 2.5 10.4 7l4.5 1.4-4.5 1.4L9 14.3 7.6 9.8 3.1 8.4l4.5-1.4z" />
    <path d="m15.5 13.5.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z" />
  </NavIcon>
)

const CompareIcon = ({ active }) => (
  <NavIcon active={active}>
    <path d="M3 7h13" />
    <path d="m13 4 3 3-3 3" />
    <path d="M17 13H4" />
    <path d="m7 10-3 3 3 3" />
  </NavIcon>
)

const ResearchIcon = ({ active }) => (
  <NavIcon active={active}>
    <circle cx="10" cy="10" r="7" />
    <circle cx="10" cy="10" r="2.6" />
    <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2" />
  </NavIcon>
)

const RelatedIcon = ({ active }) => (
  <NavIcon active={active}>
    <path d="M6 2.5h5.5L15 6v11.5H6z" />
    <path d="M11.5 2.5V6H15" />
    <path d="M8.5 10h4M8.5 13h4" />
  </NavIcon>
)

const CitationIcon = ({ active }) => (
  <NavIcon active={active}>
    <circle cx="10" cy="10" r="2" />
    <circle cx="4.5" cy="4.5" r="1.6" />
    <circle cx="15.5" cy="4.5" r="1.6" />
    <circle cx="10" cy="16.5" r="1.6" />
    <path d="M5.6 5.6 8.6 8.6M14.4 5.6 11.4 8.6M10 12v2.9" />
  </NavIcon>
)

const SettingsIcon = ({ active }) => (
  <NavIcon active={active}>
    <circle cx="10" cy="10" r="3" />
    <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
  </NavIcon>
)

const HelpIcon = ({ active }) => (
  <NavIcon active={active}>
    <circle cx="10" cy="10" r="8" />
    <path d="M7.8 7.5a2.3 2.3 0 1 1 3.4 2c-.8.4-1.2 1-1.2 1.9M10 14.5v.2" />
  </NavIcon>
)

const ExternalLinkIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M5 3h6v6M5 9l4-4" stroke="#5a4fcf" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="m9 7-3 3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M6 2.5H4A1.5 1.5 0 0 0 2.5 4v8A1.5 1.5 0 0 0 4 13.5h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M10 5l3 3-3 3M13 8H6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="7" stroke="#1e2250" strokeWidth="2.2" />
    <path d="M20 20l-4-4" stroke="#1e2250" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

const BellIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// ---------- Warning/Icon components ----------
const WarningIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M13 2l9 16h-18z" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 8v2M13 16v2" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const BrainIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M13 4c-4 0-6 3-6 6s2 6 6 6 6-3 6-6-2-6-6-6zM8 10c-1.5 0-2-1-2-2s0.5-2 2-2M18 10c1.5 0 2-1 2-2s-0.5-2-2-2M8 16c-1.5 0-2 1-2 2s0.5 2 2 2M18 16c1.5 0 2 1 2 2s-0.5 2-2 2" stroke="#5a4fcf" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TargetIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <circle cx="13" cy="13" r="10" stroke="#5a4fcf" strokeWidth="1.6" />
    <circle cx="13" cy="13" r="5" stroke="#5a4fcf" strokeWidth="1.6" />
    <path d="M13 3v2M13 21v2M3 13h2M21 13h2" stroke="#5a4fcf" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const ResultsIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M6 20h2v-6h2v-4h2v-2h2v-8h2" stroke="#5a4fcf" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 20l2-2M10 14l2-2M12 10l2-2M14 8l2-2" stroke="#5a4fcf" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const BookmarkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M6 16V8.5L9 12.5 12 8.5V16z" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const FileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M5 2.5h6l4 4v11H5z" stroke="#5a4fcf" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M11 2.5v4h4" stroke="#5a4fcf" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M7.5 10.5h5M7.5 13.5h5" stroke="#5a4fcf" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const TargetLargeIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
    <circle cx="22" cy="22" r="14" stroke="#ffffff" strokeWidth="2.4" />
    <circle cx="22" cy="22" r="7" stroke="#ffffff" strokeWidth="2.4" />
    <circle cx="22" cy="22" r="2.2" fill="#ffffff" />
    <path d="M22 3v6M22 35v6M3 22h6M35 22h6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
)

const ArrowRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M3 9h12M11 5l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const DocumentIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M6 3h8l4 4v14H6z" stroke="#5a4fcf" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M14 3v5h5M9 12h6M9 16h6" stroke="#5a4fcf" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const CheckCircleIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" fill="#16a34a" />
    <path d="m8 12 2.5 2.5L16 9" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ScalesIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M12 3v17M7 20h10M4 7h16M6 7l-3 6h6zM18 7l-3 6h6z" stroke="#ea8a2f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChartBarIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M4 20V10M10 20V5M16 20v-7M22 20H2" stroke="#5a4fcf" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const BoltIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="m13 2-8 12h6l-1 8 9-13h-6z" stroke="#5a4fcf" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
)

const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M12 3v11M8 10l4 4 4-4M5 20h14" stroke="#5a4fcf" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// ---------- Nav items ----------
const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', Icon: HomeIcon },
  { key: 'library', label: 'My Library', Icon: LibraryIcon },
  { key: 'upload', label: 'Upload Paper', Icon: UploadIcon },
  { key: 'summary', label: 'AI Summary', Icon: SparklesIcon },
  { key: 'compare', label: 'Compare Papers', Icon: CompareIcon },
  { key: 'gap', label: 'Research Gap', Icon: ResearchIcon },
  { key: 'related', label: 'Related Papers', Icon: RelatedIcon },
  { key: 'citation', label: 'Citation Network', Icon: CitationIcon },
  { key: 'settings', label: 'Settings', Icon: SettingsIcon },
  { key: 'help', label: 'Help & Support', Icon: HelpIcon },
]

const NavItem = ({ item, active, onSelect }) => {
  const Icon = item.Icon
  return (
    <button
      className={`nav-item ${active ? 'active' : 'inactive'}`}
      onClick={() => onSelect(item.key)}
    >
      <Icon active={active} />
      <span>{item.label}</span>
    </button>
  )
}

// ---------- Card ----------
const Card = ({ title, Icon, iconBg, children }) => (
  <section className="card">
    <div className="card-header">
      <span className="card-icon" style={{ backgroundColor: iconBg }}><Icon /></span>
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
      stroke="#5a4fcf"
      strokeWidth="1.5"
      opacity="0.5"
    />
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={isCentral ? '#5a4fcf' : '#ffffff'}
      stroke={isCentral ? '#7a6ee6' : '#cbd5e1'}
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
    <div className="page-header">
      <div className="page-breadcrumb">
        <button className="breadcrumb-btn">
          <ChevronLeftIcon />
          <span>AI Summary</span>
        </button>
      </div>
      <h2 className="page-title">Deep Learning for Healthcare Analytics: A Transformer-Based Approach</h2>
      <p className="page-subtitle">
        Authors: Zhang et al. (2024) • Published in IEEE Healthcare Informatics • 12 pages
      </p>
    </div>

    <div className="cards-grid">
      <div className="card-column">
        <Card title="Problem" Icon={WarningIcon} iconBg="#fef3c7">
          <li>Scaling AI models in healthcare is computationally expensive and slow</li>
          <li>Current methods lack efficiency for real-time clinical analysis</li>
        </Card>
        <Card title="Methodology" Icon={BrainIcon} iconBg="#e9d5ff">
          <li>Proposed transformer architecture with attention optimization layers</li>
          <li>Trained on 50k anonymized clinical records using federated learning</li>
          <li>Optimized using model pruning and quantization techniques</li>
        </Card>
      </div>

      <div className="card-column">
        <Card title="Objectives" Icon={TargetIcon} iconBg="#e9d5ff">
          <li>Develop a more efficient transformer-based model for healthcare data</li>
          <li>Reduce model latency while maintaining high diagnostic accuracy</li>
        </Card>
        <Card title="Results" Icon={ResultsIcon} iconBg="#e9d5ff">
          <li>Achieved 94% accuracy on diagnosis prediction task</li>
          <li>42% faster inference time vs baseline models</li>
          <li>Reduced computational cost by 38%</li>
        </Card>
      </div>
    </div>

    <div className="ai-summary">
      <div className="ai-header">
        <SparklesIcon active />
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
                  <circle cx="13" cy="13" r="10" stroke="#5a4fcf" strokeWidth="1.6" />
                  <circle cx="13" cy="13" r="5" stroke="#5a4fcf" strokeWidth="1.6" />
                  <path d="M13 3v2M13 21v2M3 13h2M21 13h2" stroke="#5a4fcf" strokeWidth="1.6" strokeLinecap="round" />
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

// ---------- Screen: Compare Papers ----------
const COMPARE_PAPERS = [
  {
    title: 'Deep Learning for Healthcare (2024)',
    meta: 'J. Biomedical AI • 2024',
    methodology: 'Transformer-based CNN model',
    results: [
      { text: '92% accuracy', badge: 'High accuracy', tone: 'high' },
      { text: '40% faster inference' },
    ],
    limitations: 'Limited to structured data • High compute cost',
  },
  {
    title: 'Machine Learning in Medicine (2023)',
    meta: 'MedAI Journal • 2023',
    methodology: 'Random Forest + SVM ensemble',
    results: [
      { text: '85% accuracy', badge: 'Interpretable', tone: 'interpretable' },
      { text: '60% interpretability' },
    ],
    limitations: 'Smaller dataset • Lower scalability',
  },
  {
    title: 'AI Applications in Diagnostics (2024)',
    meta: 'HealthTech Review • 2024',
    methodology: 'Hybrid neural network approach',
    results: [
      { text: '89% accuracy', badge: 'Real-time', tone: 'realtime' },
      { text: 'Real-time prediction' },
    ],
    limitations: 'Restricted to imaging data • Needs validation',
  },
]

const ComparePapersScreen = ({ onViewGap }) => {
  return (
    <section className="compare-screen">
      {/* Page hero */}
      <div className="compare-hero">
        <h1 className="compare-hero-title">Compare Papers</h1>
        <p className="compare-hero-subtitle">
          Compare key insights across 3 research papers to identify similarities and gaps
        </p>
      </div>

      {/* Comparison table */}
      <div className="compare-panel">
        <div className="compare-panel-header">
          <h2 className="compare-panel-title">Paper Comparison</h2>
          <span className="compare-count-badge">3 Papers</span>
        </div>

        <div className="compare-table-wrap">
          <div className="compare-table">
            <div className="compare-table-head">
              <div>Paper</div>
              <div>Methodology</div>
              <div>Results</div>
              <div>Limitations</div>
            </div>

            {COMPARE_PAPERS.map((paper) => (
              <div className="compare-row" key={paper.title}>
                <div className="compare-cell compare-paper-cell">
                  <span className="compare-file-icon"><FileIcon /></span>
                  <div className="compare-paper-info">
                    <h4>{paper.title}</h4>
                    <p>{paper.meta}</p>
                  </div>
                </div>

                <div className="compare-cell">
                  <p>{paper.methodology}</p>
                </div>

                <div className="compare-cell">
                  {paper.results.map((result, i) => (
                    <p key={i}>
                      {result.text}
                      {result.badge && (
                        <>
                          <span className="compare-sep">•</span>
                          <span className={`result-badge ${result.tone}`}>{result.badge}</span>
                        </>
                      )}
                    </p>
                  ))}
                </div>

                <div className="compare-cell">
                  <p>{paper.limitations}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Research gap analysis */}
      <div className="gap-analysis">
        <div className="gap-analysis-inner">
          <div className="gap-main">
            <div className="gap-heading">
              <TargetLargeIcon />
              <h2 className="gap-title">Research Gap Analysis</h2>
            </div>
            <p className="gap-subtitle">
              Based on the comparison above, the following research gaps are identified:
            </p>
            <ul className="gap-list">
              <li>
                <strong>Limited validated datasets across the three studies</strong> — all rely on
                proprietary or small-scale data
              </li>
              <li>
                <strong>Need for real-time inference optimization</strong> — only one paper explores
                real-time performance, and scalability is inconsistent
              </li>
              <li>
                <strong>Explainability remains a challenge across models</strong> — current approaches
                lack interpretability for clinical adoption
              </li>
            </ul>
          </div>

          <button className="directions-btn" onClick={onViewGap}>
            View Research Gap <ArrowRightIcon />
          </button>
        </div>
      </div>
    </section>
  )
}

// ---------- Screen: Research Gap ----------
// Content & logic ported from the standalone `research-gap-vite` project.
const GAP_PAPERS = [
  'Deep Learning for Healthcare',
  'AI in Education',
  'Federated Learning for Privacy',
  'NLP for Legal Documents',
  'Computer Vision in Agriculture',
]

const GAP_INITIAL_PAIR = { paper1: GAP_PAPERS[0], paper2: GAP_PAPERS[1] }

const DEFAULT_GAP_RESULT = {
  gaps: [
    { title: 'Identified Gap 1', description: 'Limited Dataset Diversity', level: 78, label: '78% severity', tone: 'orange' },
    { title: 'Identified Gap 2', description: 'Lack of Real-World Validation', level: 70, label: 'High', tone: 'blue' },
    { title: 'Identified Gap 3', description: 'No Explainability Framework', level: 75, label: 'Critical', tone: 'violet' },
  ],
  directions: [
    'Investigate diverse, multi-demographic datasets to improve generalizability across populations.',
    'Conduct longitudinal studies to validate AI models in real-world healthcare and education settings.',
    'Develop interpretable/explainable AI frameworks tailored to non-technical stakeholders.',
    'Explore cross-domain transfer learning between healthcare and education data for robustness.',
  ],
  score: 82,
}

// Deterministic pseudo-analysis so the same pair of papers always gives the same gaps.
const analyzeGap = (paper1, paper2) => {
  if (paper1 === GAP_INITIAL_PAIR.paper1 && paper2 === GAP_INITIAL_PAIR.paper2) return DEFAULT_GAP_RESULT

  const seed = [...(paper1 + paper2)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const pick = (offset, min, max) => min + ((seed * (offset + 7)) % (max - min + 1))
  const a = paper1.split(' ').slice(-1)[0]
  const b = paper2.split(' ').slice(-1)[0]
  const severity = pick(1, 60, 92)

  return {
    gaps: [
      { title: 'Identified Gap 1', description: 'Limited Dataset Diversity', level: severity, label: `${severity}% severity`, tone: 'orange' },
      { title: 'Identified Gap 2', description: 'Lack of Real-World Validation', level: pick(2, 55, 85), label: 'High', tone: 'blue' },
      { title: 'Identified Gap 3', description: 'No Explainability Framework', level: pick(3, 65, 90), label: 'Critical', tone: 'violet' },
    ],
    directions: [
      `Build larger, more diverse benchmark datasets shared between ${a} and ${b} research.`,
      `Run long-term field studies to validate ${paper1.toLowerCase()} methods in real settings.`,
      'Design explainable models that non-technical stakeholders can audit and trust.',
      `Test cross-domain transfer learning between ${a} and ${b} data for robustness.`,
    ],
    score: pick(4, 65, 94),
  }
}

// Icons for the gap cards (currentColor so they work on white cards).
const LineIcon = ({ size = 22, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const GAP_ICONS = {
  orange: (
    <>
      <path d="M22 7 13.5 15.5 8.5 10.5 2 17" />
      <path d="M16 7h6v6" />
    </>
  ),
  blue: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M12 8v8M8.5 8.5l7 7M15.5 8.5l-7 7" />
    </>
  ),
  violet: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
    </>
  ),
}

const SparkleLineIcon = () => (
  <LineIcon>
    <path d="M12 3.5 13.6 8.4 18.5 10 13.6 11.6 12 16.5 10.4 11.6 5.5 10l4.9-1.6z" />
    <path d="m18.5 16 .6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z" />
  </LineIcon>
)

const ResearchGapScreen = () => {
  const [paper1, setPaper1] = useState(GAP_INITIAL_PAIR.paper1)
  const [paper2, setPaper2] = useState(GAP_INITIAL_PAIR.paper2)
  const [result, setResult] = useState(() => analyzeGap(GAP_INITIAL_PAIR.paper1, GAP_INITIAL_PAIR.paper2))
  const [loading, setLoading] = useState(false)

  const handleFindGap = () => {
    setLoading(true)
    window.setTimeout(() => {
      setResult(analyzeGap(paper1, paper2))
      setLoading(false)
    }, 600)
  }

  const radius = 68
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (result.score / 100) * circumference

  return (
    <section className="screen-panel gap-screen">
      <div className="page-header">
        <h2 className="page-title">Research Gap</h2>
        <p className="page-subtitle">Identify gaps and future research opportunities</p>
      </div>

      {/* Select papers to analyze */}
      <div className="dash-card gap-analyze-card">
        <h3 className="gap-card-title">
          <SparkleLineIcon /> Select Papers to Analyze
        </h3>
        <div className="gap-select-row">
          <div className="gap-field">
            <label htmlFor="gapPaper1">Paper 1</label>
            <select id="gapPaper1" value={paper1} onChange={(event) => setPaper1(event.target.value)}>
              {GAP_PAPERS.map((paper) => (
                <option key={paper}>{paper}</option>
              ))}
            </select>
          </div>
          <div className="gap-field">
            <label htmlFor="gapPaper2">Paper 2</label>
            <select id="gapPaper2" value={paper2} onChange={(event) => setPaper2(event.target.value)}>
              {GAP_PAPERS.map((paper) => (
                <option key={paper}>{paper}</option>
              ))}
            </select>
          </div>
          <button type="button" className="gap-find-btn" onClick={handleFindGap} disabled={loading}>
            <SparkleLineIcon /> {loading ? 'Analyzing...' : 'Find Research Gap'}
          </button>
        </div>
      </div>

      {/* Identified gaps */}
      <div className="gap-grid" aria-live="polite">
        {result.gaps.map((gap) => (
          <article className={`dash-card gap-item is-${gap.tone}`} key={gap.title}>
            <div className="gap-item-head">
              <span className="gap-item-icon">
                <LineIcon size={26}>{GAP_ICONS[gap.tone]}</LineIcon>
              </span>
              {gap.tone === 'orange' && <span className="gap-badge">{gap.label}</span>}
            </div>
            <h3>{gap.title}</h3>
            <p className="gap-item-desc">{gap.description}</p>
            <div className="gap-meta">
              {gap.tone === 'orange' ? (
                <span>{gap.level}%</span>
              ) : (
                <>
                  <span className="gap-badge">{gap.label}</span>
                  {gap.tone === 'blue' && <span>Gap</span>}
                </>
              )}
            </div>
            <div
              className="gap-bar"
              role="progressbar"
              aria-label={`${gap.description} severity`}
              aria-valuenow={gap.level}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${gap.level}%` }} />
            </div>
          </article>
        ))}
      </div>

      {/* Future directions + gap score */}
      <div className="gap-bottom">
        <section className="dash-card">
          <h3 className="gap-card-title">
            <SparkleLineIcon /> Future Research Directions
          </h3>
          <ul className="gap-directions">
            {result.directions.map((direction) => (
              <li key={direction}>{direction}</li>
            ))}
          </ul>
        </section>

        <section className="dash-card gap-score">
          <h3 className="gap-score-title">Gap Score</h3>
          <div className="gap-ring" role="img" aria-label={`Overall gap score ${result.score} percent`}>
            <svg width="160" height="160" viewBox="0 0 160 160" aria-hidden="true">
              <circle cx="80" cy="80" r={radius} fill="none" stroke="#e1e5fa" strokeWidth="16" />
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#5a4fcf"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <span className="gap-ring-value">{result.score}%</span>
          </div>
          <p className="gap-score-label">Overall Gap Score</p>
          <p className="gap-score-note">
            {result.score >= 75
              ? 'Strong opportunity for novel research'
              : 'Moderate opportunity for novel research'}
          </p>
        </section>
      </div>
    </section>
  )
}

// ---------- Screen: Upload Paper ----------
const CloudUpIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 18a4.5 4.5 0 0 1-.4-9A5.5 5.5 0 0 1 17.3 8.4 3.8 3.8 0 0 1 17 18" />
    <path d="M12 12v6M9.5 14.5 12 12l2.5 2.5" />
  </svg>
)

const UploadArrowIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 16V4M7 9l5-5 5 5" />
    <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
  </svg>
)

const UPLOAD_MAX_SIZE = 50 * 1024 * 1024

const formatUploadSize = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

const UploadScreen = () => {
  const [uploads, setUploads] = useState([
    { id: 'demo-1', name: 'AI_in_Healthcare.pdf', size: '2.4 MB', progress: 75 },
    { id: 'demo-2', name: 'ML_Survey.pdf', size: '1.8 MB', progress: 45 },
    { id: 'demo-3', name: 'Research_Gap.pdf', size: '3.1 MB', progress: 100 },
  ])
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const hasActiveUploads = uploads.some((upload) => upload.progress < 100)

  useEffect(() => {
    if (!hasActiveUploads) return undefined
    const timer = window.setInterval(() => {
      setUploads((list) =>
        list.map((upload) =>
          upload.progress < 100
            ? { ...upload, progress: Math.min(100, upload.progress + Math.ceil(Math.random() * 6)) }
            : upload,
        ),
      )
    }, 700)
    return () => window.clearInterval(timer)
  }, [hasActiveUploads])

  const addFiles = (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    const rejected = files.filter(
      (file) =>
        !(file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) ||
        file.size > UPLOAD_MAX_SIZE,
    )
    const accepted = files.filter((file) => !rejected.includes(file))
    setError(rejected.length ? `${rejected.length} file(s) skipped. Only PDF files up to 50MB are allowed.` : '')
    if (!accepted.length) return
    setUploads((list) => [
      ...accepted.map((file) => ({
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        name: file.name,
        size: formatUploadSize(file.size),
        progress: 0,
      })),
      ...list,
    ])
  }

  const removeUpload = (id) => {
    setUploads((list) => list.filter((upload) => upload.id !== id))
  }

  return (
    <section className="screen-panel upload-screen">
      <div className="page-header">
        <h2 className="page-title">Upload Paper</h2>
        <p className="page-subtitle">Upload research papers to analyze, summarize, and compare</p>
      </div>

      <div
        className={`upload-dropzone${dragging ? ' is-dragging' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          addFiles(event.dataTransfer.files)
        }}
      >
        <div className="upload-drop-inner">
          <span className="upload-cloud"><CloudUpIcon /></span>
          <h3 className="upload-drop-title">Drag &amp; Drop your PDF here</h3>
          <p className="upload-drop-sub">Or click to browse files from your device</p>
          <button type="button" className="upload-browse-btn" onClick={() => inputRef.current?.click()}>
            <UploadArrowIcon /> Upload Paper
          </button>
          <p className="upload-hint">Supported format: PDF • Max file size: 50MB</p>
          {error && <p className="upload-error">{error}</p>}
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            className="upload-file-input"
            onChange={(event) => {
              addFiles(event.target.files)
              event.target.value = ''
            }}
          />
        </div>
      </div>

      <div className="upload-list-head">
        <h3 className="upload-list-title">Uploads</h3>
        <span className="upload-count-badge">{uploads.length} files</span>
      </div>

      <div className="upload-list-card">
        {uploads.length === 0 && <p className="upload-empty">No papers uploaded yet.</p>}
        {uploads.map((upload) => {
          const done = upload.progress >= 100
          return (
            <div key={upload.id} className={`upload-row${done ? ' is-done' : ''}`}>
              <span className="upload-row-icon">
                <CloudUpIcon size={26} />
                {done && (
                  <span className="upload-check">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="m2.5 6 2.3 2.3L9.5 3.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                )}
              </span>
              <div className="upload-row-info">
                <p className="upload-row-name">{upload.name}</p>
                <p className="upload-row-meta">{upload.size} • {done ? 'Upload complete' : 'Uploading...'}</p>
              </div>
              <div className="upload-row-progress">
                <span className="upload-row-percent">{done ? `✓${upload.progress}%` : `${upload.progress}%`}</span>
                <div
                  className="upload-row-bar"
                  role="progressbar"
                  aria-label={`${upload.name} upload progress`}
                  aria-valuenow={upload.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${upload.progress}%` }} />
                </div>
              </div>
              <button type="button" className="upload-remove" aria-label={`Remove ${upload.name}`} onClick={() => removeUpload(upload.id)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// ---------- Screen: Dashboard ----------
const ACTIVITY_DATA = {
  '7D': {
    labels: ['Mon 8', 'Tue 9', 'Wed 10', 'Thu 11', 'Fri 12', 'Sat 13', 'Sun 14'],
    values: [2, 4, 3, 4, 6, 4, 6],
  },
  '30D': {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7'],
    values: [3, 5, 4, 5, 6, 5, 7],
  },
  '90D': {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    values: [2, 3, 4, 5, 6, 7, 8],
  },
}

const DASHBOARD_STATS = [
  { label: 'Total Papers', value: '12', trend: '+2 this week', tone: 'purple', Icon: DocumentIcon },
  { label: 'Summaries', value: '8', trend: '+1 this week', tone: 'green', Icon: CheckCircleIcon },
  { label: 'Comparisons', value: '3', trend: '+1 this week', tone: 'orange', Icon: ScalesIcon },
]

const QUICK_ACTIONS = [
  { key: 'upload', title: 'Upload Paper', subtitle: 'Add new research', tone: 'purple', Icon: UploadIcon },
  { key: 'compare', title: 'Compare Papers', subtitle: 'Find similarities', tone: 'green', Icon: CompareIcon },
  { key: 'gap', title: 'Find Research Gap', subtitle: 'Discover gaps', tone: 'purple', Icon: ResearchIcon },
  { key: 'summary', title: 'Get AI Summary', subtitle: 'Summarize instantly', tone: 'purple', Icon: SparklesIcon },
]

const RECENT_PAPERS = [
  { title: 'AI in Healthcare', meta: 'Dec 14, 2026 • 2.4 MB', status: 'Summarized', tone: 'summarized' },
  { title: 'ML Survey Paper', meta: 'Dec 12, 2026 • 1.8 MB', status: 'Analyzed', tone: 'analyzed' },
  { title: 'Research Gap Analysis', meta: 'Dec 10, 2026 • 3.1 MB', status: 'Complete', tone: 'complete' },
]

const RESEARCH_INSIGHTS = [
  'Most research focuses on AI & ML.',
  'Research gap found in recent papers.',
  'Consider exploring real-time solutions.',
]

const DashboardArt = () => (
  <svg viewBox="0 0 240 180" className="dash-art" aria-hidden="true">
    <circle cx="166" cy="66" r="54" fill="rgba(255, 255, 255, 0.12)" />
    <path d="M43 24l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="rgba(255, 255, 255, 0.7)" />
    <g transform="translate(24 46)">
      <rect x="0" y="76" width="98" height="18" rx="5" fill="#9b8ef2" />
      <rect x="6" y="57" width="98" height="18" rx="5" fill="#c3b8f8" />
      <rect x="0" y="38" width="98" height="18" rx="5" fill="#e8e3ff" />
      <rect x="10" y="43" width="32" height="4" rx="2" fill="#8b7ff0" />
    </g>
    <g transform="translate(130 18)">
      <rect x="0" y="0" width="80" height="96" rx="12" fill="#f7f5ff" />
      <rect x="13" y="15" width="54" height="6" rx="3" fill="#c9c1f5" />
      <rect x="13" y="29" width="44" height="5" rx="2.5" fill="#ddd8f8" />
      <rect x="13" y="41" width="50" height="5" rx="2.5" fill="#ddd8f8" />
      <rect x="13" y="53" width="36" height="5" rx="2.5" fill="#ddd8f8" />
      <rect x="23" y="68" width="44" height="36" rx="8" fill="#5a4fcf" />
      <text x="45" y="91" textAnchor="middle" fontSize="15" fontWeight="700" fill="#ffffff">
        AI
      </text>
    </g>
  </svg>
)

const DashboardScreen = ({ onNavigate, userName }) => {
  const [range, setRange] = useState('7D')
  const activity = ACTIVITY_DATA[range]
  const chart = { width: 560, height: 230, left: 34, right: 18, top: 18, bottom: 42, max: 8 }
  const plotWidth = chart.width - chart.left - chart.right
  const plotHeight = chart.height - chart.top - chart.bottom
  const points = activity.values.map((value, index) => ({
    value,
    x: chart.left + (plotWidth / (activity.values.length - 1)) * index,
    y: chart.top + plotHeight - (value / chart.max) * plotHeight,
  }))
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${chart.top + plotHeight} L ${points[0].x} ${chart.top + plotHeight} Z`
  const peak = points.reduce((best, point) => (point.value > best.value ? point : best), points[0])

  return (
    <section className="dashboard-screen">
      <div className="dash-top">
        <div className="dash-hero">
          <div className="dash-hero-copy">
            <h1>Welcome Back, {userName}! 👋</h1>
            <p>Turn complex research into clear insights with LitLens AI.</p>
            <button className="dash-hero-btn" onClick={() => onNavigate('upload')}>
              Upload Your First Paper <ArrowRightIcon />
            </button>
          </div>
          <DashboardArt />
        </div>

        {DASHBOARD_STATS.map((stat) => {
          const Icon = stat.Icon
          return (
            <article className={`dash-stat ${stat.tone}`} key={stat.label}>
              <span className="dash-stat-icon"><Icon /></span>
              <p className="dash-stat-value">{stat.value}</p>
              <p className="dash-stat-label">{stat.label}</p>
              <p className="dash-stat-trend">↑ {stat.trend}</p>
            </article>
          )
        })}
      </div>

      <div className="dash-middle">
        <section className="dash-card activity-card">
          <div className="dash-card-head">
            <h2 className="dash-card-title"><ChartBarIcon /> Your Research Activity</h2>
            <div className="range-switch">
              {Object.keys(ACTIVITY_DATA).map((option) => (
                <button
                  key={option}
                  type="button"
                  className={range === option ? 'active' : ''}
                  onClick={() => setRange(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="chart-wrap">
            <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="activity-chart" role="img" aria-label="Research activity chart">
              <defs>
                <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5a4fcf" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#5a4fcf" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 2, 4, 6, 8].map((tick) => {
                const y = chart.top + plotHeight - (tick / chart.max) * plotHeight
                return (
                  <g key={tick}>
                    <line x1={chart.left} x2={chart.width - chart.right} y1={y} y2={y} stroke="#e4e4f0" strokeWidth="1" />
                    <text x={chart.left - 10} y={y + 4} textAnchor="end" fontSize="11" fill="#8a8da3">{tick}</text>
                  </g>
                )
              })}
              <path d={areaPath} fill="url(#activityFill)" />
              <path d={linePath} fill="none" stroke="#5a4fcf" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {points.map((point, index) => (
                <circle key={index} cx={point.x} cy={point.y} r="4.5" fill="#ffffff" stroke="#5a4fcf" strokeWidth="2.5" />
              ))}
              {points.map((point, index) => (
                <text key={activity.labels[index]} x={point.x} y={chart.height - 16} textAnchor="middle" fontSize="11" fill="#6b6f86">
                  {activity.labels[index]}
                </text>
              ))}
            </svg>
            <span
              className="chart-tooltip"
              style={{ left: `${(peak.x / chart.width) * 100}%` }}
            >
              {peak.value} Papers
            </span>
          </div>
        </section>

        <section className="dash-card quick-card">
          <div className="dash-card-head">
            <h2 className="dash-card-title"><BoltIcon /> Quick Actions</h2>
          </div>
          <div className="quick-actions-grid">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.Icon
              return (
                <button type="button" className="quick-action" key={action.key} onClick={() => onNavigate(action.key)}>
                  <span className={`quick-icon ${action.tone}`}><Icon /></span>
                  <span className="quick-copy">
                    <strong>{action.title}</strong>
                    <small>{action.subtitle}</small>
                  </span>
                  <span className="quick-arrow"><ArrowRightIcon /></span>
                </button>
              )
            })}
          </div>
        </section>
      </div>

      <div className="dash-bottom">
        <section className="dash-card recent-card">
          <div className="dash-card-head">
            <h2 className="dash-card-title"><DocumentIcon /> Recent Papers</h2>
            <button type="button" className="dash-link" onClick={() => onNavigate('library')}>
              View All <ArrowRightIcon />
            </button>
          </div>
          <div className="recent-list">
            {RECENT_PAPERS.map((paper) => (
              <div className="recent-row" key={paper.title}>
                <span className="pdf-badge">PDF</span>
                <div className="recent-copy">
                  <h3>{paper.title}</h3>
                  <p>{paper.meta}</p>
                </div>
                <span className={`status-pill ${paper.tone}`}>{paper.status}</span>
                <button
                  type="button"
                  className="download-btn"
                  aria-label={`Download ${paper.title}`}
                  onClick={() => alert(`Downloading: ${paper.title}`)}
                >
                  <DownloadIcon />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="dash-card insights-card">
          <div className="dash-card-head">
            <h2 className="dash-card-title"><span className="insight-bulb">💡</span> Research Insights</h2>
            <button type="button" className="dash-link" onClick={() => onNavigate('gap')}>
              View Insights <ArrowRightIcon />
            </button>
          </div>
          <div className="insights-body">
            <div className="insight-donut">
              <div className="insight-donut-inner">
                <strong>85%</strong>
                <span>Research Progress</span>
              </div>
            </div>
            <div className="insight-list">
              <h3>Key Insights</h3>
              {RESEARCH_INSIGHTS.map((insight) => (
                <p key={insight}><span className="insight-check">✓</span> {insight}</p>
              ))}
            </div>
          </div>
          <div className="insight-tip">
            <SparklesIcon /> <span>Tip: Try comparing 2-3 papers for deeper insights!</span>
          </div>
        </section>
      </div>
    </section>
  )
}

// ---------- Screen: My Profile / Settings / Help ----------
const getInitials = (name) => (
  name
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
)

const Toggle = ({ checked, onChange, label }) => (
  <label className="switch">
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} aria-label={label} />
    <span className="switch-track"><span className="switch-thumb" /></span>
  </label>
)

const ProfileScreen = ({ profile, onProfileChange }) => {
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState(profile.name)
  const [draftEmail, setDraftEmail] = useState(profile.email)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState(null)

  const initials = getInitials(profile.name)

  const startEditing = () => {
    setDraftName(profile.name)
    setDraftEmail(profile.email)
    setEditing(true)
  }

  const saveProfile = (event) => {
    event.preventDefault()
    const name = draftName.trim()
    const email = draftEmail.trim()
    if (!name || !email) return
    onProfileChange({ name, email })
    setEditing(false)
  }

  const updatePassword = (event) => {
    event.preventDefault()
    if (!currentPassword || !newPassword) {
      setPasswordMessage({ type: 'error', text: 'Please fill in both password fields.' })
      return
    }
    if (newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters.' })
      return
    }
    setPasswordMessage({ type: 'success', text: 'Password updated successfully.' })
    setCurrentPassword('')
    setNewPassword('')
  }

  return (
    <section className="profile-screen">
      <div className="page-header profile-page-head">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">View your account details and update your password.</p>
      </div>

      <div className="profile-grid">
          <section className="dash-card profile-card">
            <h2 className="profile-card-title">My Profile</h2>
            <div className="profile-identity">
              <div className="profile-big-avatar">{initials.charAt(0)}</div>
              {editing ? (
                <form className="profile-edit-form" onSubmit={saveProfile}>
                  <label className="field-label">
                    Full Name
                    <input value={draftName} onChange={(event) => setDraftName(event.target.value)} />
                  </label>
                  <label className="field-label">
                    Email Address
                    <input type="email" value={draftEmail} onChange={(event) => setDraftEmail(event.target.value)} />
                  </label>
                  <div className="profile-form-actions">
                    <button type="submit" className="primary-btn">Save</button>
                    <button type="button" className="ghost-btn" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </form>
              ) : (
                <>
                  <h3 className="profile-name">{profile.name}</h3>
                  <p className="profile-email">{profile.email}</p>
                  <button type="button" className="primary-btn profile-edit-btn" onClick={startEditing}>
                    Edit Profile
                  </button>
                </>
              )}
            </div>
            <dl className="profile-facts">
              <div>
                <dt>Role</dt>
                <dd>Researcher</dd>
              </div>
              <div>
                <dt>Joined</dt>
                <dd>Jan 2024</dd>
              </div>
            </dl>
          </section>

          <section className="dash-card profile-card">
            <h2 className="profile-card-title">Account Settings</h2>
            <div className="account-block">
              <h3>Change Password</h3>
              <p className="muted-copy">Update your password to keep your account secure.</p>
              <form className="account-form" onSubmit={updatePassword}>
                <label className="field-label">
                  Current Password
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder="Enter current password"
                  />
                </label>
                <label className="field-label">
                  New Password
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Enter new password"
                  />
                </label>
                <button type="submit" className="primary-btn">Update password</button>
                {passwordMessage && <p className={`form-message ${passwordMessage.type}`}>{passwordMessage.text}</p>}
              </form>
            </div>
          </section>
        </div>
    </section>
  )
}

const SettingsScreen = ({ profile, onOpenProfile }) => {
  const [preferences, setPreferences] = useState({
    email: true,
    weekly: true,
    citations: false,
    autoSave: true,
  })
  const [preferencesSaved, setPreferencesSaved] = useState(false)
  const initials = getInitials(profile.name)

  const updatePreference = (key, value) => {
    setPreferences((current) => ({ ...current, [key]: value }))
    setPreferencesSaved(false)
  }

  return (
    <section className="profile-screen settings-screen">
      <div className="page-header profile-page-head">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage notifications and your LitLens account preferences.</p>
      </div>

      <div className="settings-grid">
        <section className="dash-card profile-card">
          <h2 className="profile-card-title">Notification Preferences</h2>
          <div className="settings-list">
            <div className="settings-row">
              <div>
                <h3>Email notifications</h3>
                <p>Get updates about summaries and comparisons.</p>
              </div>
              <Toggle checked={preferences.email} onChange={(value) => updatePreference('email', value)} label="Email notifications" />
            </div>
            <div className="settings-row">
              <div>
                <h3>Weekly summary digest</h3>
                <p>Receive a weekly overview of your research activity.</p>
              </div>
              <Toggle checked={preferences.weekly} onChange={(value) => updatePreference('weekly', value)} label="Weekly summary digest" />
            </div>
            <div className="settings-row">
              <div>
                <h3>Citation alerts</h3>
                <p>Notify me when a saved paper gets new citations.</p>
              </div>
              <Toggle checked={preferences.citations} onChange={(value) => updatePreference('citations', value)} label="Citation alerts" />
            </div>
            <div className="settings-row">
              <div>
                <h3>Auto-save summaries</h3>
                <p>Automatically add new summaries to My Library.</p>
              </div>
              <Toggle checked={preferences.autoSave} onChange={(value) => updatePreference('autoSave', value)} label="Auto-save summaries" />
            </div>
          </div>
          <button type="button" className="primary-btn settings-save" onClick={() => setPreferencesSaved(true)}>
            Save preferences
          </button>
          {preferencesSaved && <p className="form-message success">Preferences saved.</p>}
        </section>

        <section className="dash-card profile-card">
          <h2 className="profile-card-title">Account</h2>
          <div className="account-summary">
            <div className="profile-big-avatar small">{initials.charAt(0)}</div>
            <div>
              <strong>{profile.name}</strong>
              <p>{profile.email}</p>
            </div>
          </div>
          <dl className="profile-facts compact">
            <div>
              <dt>Role</dt>
              <dd>Researcher</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>Jan 2024</dd>
            </div>
          </dl>
          <button type="button" className="secondary-btn" onClick={onOpenProfile}>
            Manage profile
          </button>
        </section>
      </div>
    </section>
  )
}

const HelpScreen = ({ onContact }) => (
  <section className="profile-screen help-screen">
    <div className="page-header profile-page-head">
      <h1 className="page-title">Help & Support</h1>
      <p className="page-subtitle">Find quick answers or reach out to the LitLens support team.</p>
    </div>

    <div className="help-grid">
      <section className="dash-card profile-card">
        <h2 className="profile-card-title">Frequently Asked Questions</h2>
        <div className="faq-list">
          <details className="faq-item">
            <summary>How do I upload a paper?</summary>
            <p>Open Upload Paper from the sidebar, choose a PDF file, and LitLens AI will prepare it for summarization.</p>
          </details>
          <details className="faq-item">
            <summary>How does AI Summary work?</summary>
            <p>LitLens AI extracts the problem, objectives, methodology, and results from your paper and generates a short summary.</p>
          </details>
          <details className="faq-item">
            <summary>Can I compare more than two papers?</summary>
            <p>Yes. Compare Papers supports multiple papers so you can review methodologies, results, and limitations side by side.</p>
          </details>
          <details className="faq-item">
            <summary>Where are my saved papers?</summary>
            <p>All saved papers live in My Library, where you can search, open, or remove them.</p>
          </details>
        </div>
      </section>

      <section className="dash-card profile-card help-contact-card">
        <span className="help-round-icon"><HelpIcon active /></span>
        <h2 className="profile-card-title">Still need help?</h2>
        <p className="muted-copy">Our support team is happy to help with your account, uploads, or research workflow.</p>
        <button type="button" className="primary-btn" onClick={onContact}>
          Contact Support <ArrowRightIcon />
        </button>
        <p className="help-note">We usually reply within 24 hours.</p>
      </section>
    </div>
  </section>
)

const CONTACT_SUBJECTS = [
  'General question',
  'Account help',
  'Upload issue',
  'AI summary feedback',
  'Technical problem',
]

const ContactScreen = ({ onBack, profile }) => {
  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [subject, setSubject] = useState(CONTACT_SUBJECTS[0])
  const [message, setMessage] = useState('')
  const [attachment, setAttachment] = useState('')
  const [sent, setSent] = useState(false)

  const sendMessage = (event) => {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSent(true)
  }

  return (
    <section className="profile-screen contact-screen">
      <div className="page-header profile-page-head">
        <button type="button" className="breadcrumb-btn" onClick={onBack}>
          <ChevronLeftIcon />
          <span>Help & Support</span>
        </button>
        <h1 className="page-title">Contact Support</h1>
        <p className="page-subtitle">Tell us what you need help with and we’ll get back to you shortly.</p>
      </div>

      <div className="contact-layout">
        <form className="dash-card contact-form" onSubmit={sendMessage}>
          <div className="contact-row">
            <label className="field-label">
              Your Name
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter your name" />
            </label>
            <label className="field-label">
              Email Address
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
          </div>

          <label className="field-label">
            Subject
            <select value={subject} onChange={(event) => setSubject(event.target.value)}>
              {CONTACT_SUBJECTS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className="field-label">
            Message
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Describe your issue or question..."
              rows="5"
            />
          </label>

          <label className="attach-file">
            <input
              type="file"
              onChange={(event) => setAttachment(event.target.files?.[0]?.name || '')}
            />
            <span className="attach-plus">+</span>
            <span>{attachment || 'Attach a screenshot (optional)'}</span>
          </label>

          <button type="submit" className="primary-btn contact-submit">Send Message</button>
          {sent && (
            <p className="form-message success">
              Thanks! Your message has been sent. Support will reply within 24 hours.
            </p>
          )}
        </form>

        <aside className="contact-side">
          <section className="dash-card contact-info-card">
            <span className="help-round-icon"><HelpIcon active /></span>
            <h2>Need a quick answer?</h2>
            <p>Email us at <a href="mailto:support@litlens.ai">support@litlens.ai</a></p>
            <p className="help-note">Average response time: under 2 hours</p>
          </section>

          <section className="dash-card contact-info-card">
            <h3>Support hours</h3>
            <p>Monday – Friday<br />9:00 AM – 6:00 PM</p>
          </section>
        </aside>
      </div>
    </section>
  )
}

const APP_NAV_KEYS = [...NAV_ITEMS.map((item) => item.key), 'profile', 'contact']

const getInitialNav = () => {
  const fromHash = window.location.hash.replace('#', '')
  return APP_NAV_KEYS.includes(fromHash) && fromHash !== 'library' ? fromHash : 'dashboard'
}

export default function App() {
  const [activeNav, setActiveNav] = useState(getInitialNav)
  const contentRef = useRef(null)
  const [profile, setProfile] = useState({
    name: 'Maria Bibi',
    email: 'maria.bibi@example.com',
  })
  const sidebarInitials = getInitials(profile.name)
  const topInitial = profile.name.trim().charAt(0).toUpperCase()

  useEffect(() => {
    const syncWithHash = () => {
      const key = window.location.hash.replace('#', '')
      if (APP_NAV_KEYS.includes(key) && key !== 'library') setActiveNav(key)
    }
    window.addEventListener('hashchange', syncWithHash)
    return () => window.removeEventListener('hashchange', syncWithHash)
  }, [])

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0
  }, [activeNav])

  const handleNavSelect = (key) => {
    if (key === 'library') {
      window.location.href = 'library.html'
      return
    }
    setActiveNav(key)
    window.location.hash = key
  }

  const handleLogout = () => {
    localStorage.removeItem('litlens-auth')
    window.location.href = 'login.html'
  }

  return (
    <div className="app">
      {/* ---------- Sidebar ---------- */}
      <aside className="sidebar">
        <div className="brand">
          <img src={logo} alt="" className="brand-logo" width="54" height="54" />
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
              onSelect={handleNavSelect}
            />
          ))}
        </nav>

        <div className="profile-section">
          <div className="profile-row">
            <div className="profile-avatar">{sidebarInitials}</div>
            <div className="profile-info">
              <p>{profile.name}</p>
              <span>{profile.email}</span>
            </div>
            <button className="logout-btn" onClick={handleLogout} aria-label="Log out">
              <LogoutIcon />
            </button>
          </div>
        </div>
      </aside>

      {/* ---------- Main ---------- */}
      <main className="main">
        {/* Header */}
        <header className="header">
          <div className="search-wrapper">
            <span className="search-icon"><SearchIcon /></span>
            <input
              type="text"
              placeholder="Search papers, authors..."
              className="search-input"
            />
          </div>
          <div className="header-actions">
            <button className="notification-btn" aria-label="Notifications">
              <BellIcon />
            </button>
            <button
              type="button"
              className="user-avatar user-avatar-btn"
              onClick={() => handleNavSelect('profile')}
              aria-label="Open My Profile"
            >
              {topInitial}
            </button>
          </div>
        </header>

        {/* Scrollable content */}
        <div className="content" ref={contentRef}>
          {activeNav === 'dashboard' && (
            <DashboardScreen onNavigate={handleNavSelect} userName={profile.name.trim().split(/\s+/)[0]} />
          )}
          {activeNav === 'summary' && <SummaryScreen />}
          {activeNav === 'compare' && <ComparePapersScreen onViewGap={() => handleNavSelect('gap')} />}
          {activeNav === 'gap' && <ResearchGapScreen />}
          {activeNav === 'related' && <RelatedPapersScreen />}
          {activeNav === 'citation' && <RelatedPapersScreen />}
          {activeNav === 'profile' && (
            <ProfileScreen profile={profile} onProfileChange={setProfile} />
          )}
          {activeNav === 'settings' && (
            <SettingsScreen profile={profile} onOpenProfile={() => handleNavSelect('profile')} />
          )}
          {activeNav === 'help' && (
            <HelpScreen onContact={() => handleNavSelect('contact')} />
          )}
          {activeNav === 'contact' && (
            <ContactScreen profile={profile} onBack={() => handleNavSelect('help')} />
          )}
          {activeNav === 'library' && <div className="empty-state">My Library coming soon</div>}
          {activeNav === 'upload' && <UploadScreen />}
        </div>
      </main>
    </div>
  )
}
