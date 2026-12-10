import { useEffect, useState } from 'react'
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

// ---------- Nav items ----------
const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', Icon: HomeIcon },
  { key: 'library', label: 'My Library', Icon: LibraryIcon },
  { key: 'upload', label: 'Upload Paper', Icon: UploadIcon },
  { key: 'summary', label: 'AI Summary', Icon: SparklesIcon },
  { key: 'compare', label: 'Compare', Icon: CompareIcon },
  { key: 'gap', label: 'Research Gap', Icon: ResearchIcon },
  { key: 'related', label: 'Related Papers', Icon: RelatedIcon },
  { key: 'citation', label: 'Citation Network', Icon: CitationIcon },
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
            View Suggested Directions <ArrowRightIcon />
          </button>
        </div>
      </div>
    </section>
  )
}

// ---------- Screen: Research Gap ----------
const RESEARCH_GAPS = [
  {
    title: 'Limited validated datasets',
    description:
      'All three studies rely on proprietary or small-scale data, which limits how well the results generalise to real clinical settings.',
    tag: 'Data & Validation',
  },
  {
    title: 'Real-time inference is not optimized',
    description:
      'Only one paper explores real-time performance. Scalability and latency are inconsistent across the compared approaches.',
    tag: 'Performance',
  },
  {
    title: 'Explainability is still missing',
    description:
      'Current models lack interpretability, which makes clinical adoption and regulatory approval difficult.',
    tag: 'Trust & Adoption',
  },
]

const RESEARCH_DIRECTIONS = [
  'Build a shared, clinically validated benchmark dataset across institutions.',
  'Optimize hybrid architectures for low-latency, real-time inference at scale.',
  'Add explainability layers (attention maps, SHAP) to support clinical adoption.',
]

const ResearchGapScreen = ({ onBack }) => (
  <section className="screen-panel gap-screen">
    <div className="page-header">
      <div className="page-breadcrumb">
        <button className="breadcrumb-btn" onClick={onBack}>
          <ChevronLeftIcon />
          <span>Compare Papers</span>
        </button>
      </div>
      <h2 className="page-title">Research Gap Analysis</h2>
      <p className="page-subtitle">
        Gaps identified across the three compared papers, with suggested directions for future work.
      </p>
    </div>

    <div className="gap-cards">
      {RESEARCH_GAPS.map((gap, index) => (
        <article className="gap-card" key={gap.title}>
          <span className="gap-number">0{index + 1}</span>
          <h3>{gap.title}</h3>
          <p>{gap.description}</p>
          <span className="gap-tag">{gap.tag}</span>
        </article>
      ))}
    </div>

    <div className="gap-directions-panel">
      <div className="gap-directions-head">
        <TargetLargeIcon />
        <div>
          <h2>Suggested Research Directions</h2>
          <p>Practical next steps that address the gaps above.</p>
        </div>
      </div>
      <ol className="gap-directions-list">
        {RESEARCH_DIRECTIONS.map((direction) => (
          <li key={direction}>{direction}</li>
        ))}
      </ol>
    </div>
  </section>
)

const APP_NAV_KEYS = NAV_ITEMS.map((item) => item.key)

const getInitialNav = () => {
  const fromHash = window.location.hash.replace('#', '')
  return APP_NAV_KEYS.includes(fromHash) && fromHash !== 'library' ? fromHash : 'summary'
}

export default function App() {
  const [activeNav, setActiveNav] = useState(getInitialNav)

  useEffect(() => {
    const syncWithHash = () => {
      const key = window.location.hash.replace('#', '')
      if (APP_NAV_KEYS.includes(key) && key !== 'library') setActiveNav(key)
    }
    window.addEventListener('hashchange', syncWithHash)
    return () => window.removeEventListener('hashchange', syncWithHash)
  }, [])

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
            <div className="profile-avatar">R</div>
            <div className="profile-info">
              <p>Romaija</p>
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
            <div className="user-avatar">R</div>
          </div>
        </header>

        {/* Scrollable content */}
        <div className="content">
          {activeNav === 'summary' && <SummaryScreen />}
          {activeNav === 'compare' && <ComparePapersScreen onViewGap={() => handleNavSelect('gap')} />}
          {activeNav === 'gap' && <ResearchGapScreen onBack={() => handleNavSelect('compare')} />}
          {activeNav === 'related' && <RelatedPapersScreen />}
          {activeNav === 'citation' && <RelatedPapersScreen />}
          {activeNav === 'dashboard' && <div className="empty-state">Dashboard coming soon</div>}
          {activeNav === 'library' && <div className="empty-state">My Library coming soon</div>}
          {activeNav === 'upload' && <div className="empty-state">Upload Paper coming soon</div>}
        </div>
      </main>
    </div>
  )
}
