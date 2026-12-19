import { useEffect, useRef, useState } from 'react'
import logo from '../images/litlens-logo.png'
import './index.css'
import {
  api,
  clearSession,
  downloadPaper,
  getStoredUser,
  isLoggedIn,
  redirectToLogin,
  saveSession,
  uploadPaper,
} from './lib/api.js'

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

// ---------- Screen: AI Summary ----------
const SUMMARY_SECTIONS = [
  { key: 'problem', title: 'Problem', Icon: WarningIcon, iconBg: '#fef3c7' },
  { key: 'methodology', title: 'Methodology', Icon: BrainIcon, iconBg: '#e9d5ff' },
  { key: 'objectives', title: 'Objectives', Icon: TargetIcon, iconBg: '#e9d5ff' },
  { key: 'results', title: 'Results', Icon: ResultsIcon, iconBg: '#e9d5ff' },
]

const SUMMARY_PATTERNS = [
  ['problem', /\b(problem|challeng|issue|lack|limited|difficult|expensive|inefficien|gap|risk|scarc|struggl|limitation|concern|burden)/i],
  ['objectives', /\b(aim|objective|goal|purpose|focus|this paper|this study|this work|we investigate|we explore|we propose|intend|seek to)/i],
  ['methodology', /\b(propos|present|method|approach|train|model|architect|algorithm|framework|technique|dataset|network|utiliz|employ|design|combin|evaluat)/i],
  ['results', /\b(result|achiev|accuracy|outperform|improv|reduc|demonstrat|performance|reveal|auc|recall|f1|increase|faster|better|effective|show)/i],
]

// Splits the plain-text AI summary into sentences so the four overview cards
// can show real content from the summary instead of hardcoded bullets.
const classifySummarySentences = (text) => {
  const groups = { problem: [], methodology: [], objectives: [], results: [] }
  const sentences = String(text || '').replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+/g) || []
  for (const raw of sentences) {
    const sentence = raw.trim()
    if (!sentence) continue
    const hit = SUMMARY_PATTERNS.find(([, pattern]) => pattern.test(sentence))
    if (hit && groups[hit[0]].length < 3) groups[hit[0]].push(sentence)
  }
  return groups
}

const summaryProviderLabel = (provider) => {
  if (provider === 'gemini') return 'Generated by Gemini AI'
  if (provider === 'extractive') return 'Generated offline'
  if (provider === 'cached') return 'Saved summary'
  return 'Generated'
}

const SummaryScreen = ({ onNavigate, initialPaperId = null }) => {
  const [papers, setPapers] = useState([])
  const [papersLoading, setPapersLoading] = useState(true)
  const [papersError, setPapersError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const [paper, setPaper] = useState(null)
  const [summary, setSummary] = useState('')
  const [provider, setProvider] = useState('')
  const [loading, setLoading] = useState(false)
  const [summaryError, setSummaryError] = useState('')
  const [favoriteBusy, setFavoriteBusy] = useState(false)
  const [actionNote, setActionNote] = useState('')
  const requestRef = useRef(0)

  useEffect(() => {
    let cancelled = false
    setPapersLoading(true)
    setPapersError('')
    api('/api/papers?limit=100&sort=newest')
      .then((data) => {
        if (cancelled) return
        const list = data?.papers || []
        setPapers(list)
        setSelectedId((current) => {
          if (current && list.some((item) => item.id === current)) {
            return initialPaperId && list.some((item) => item.id === initialPaperId)
              ? initialPaperId
              : current
          }
          if (initialPaperId && list.some((item) => item.id === initialPaperId)) {
            return initialPaperId
          }
          return list[0]?.id ?? null
        })
      })
      .catch((err) => {
        if (!cancelled) setPapersError(err.message)
      })
      .finally(() => {
        if (!cancelled) setPapersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const loadSummary = async (paperId, refresh = false) => {
    if (!paperId) return
    const seq = ++requestRef.current
    setLoading(true)
    setSummaryError('')
    setActionNote('')
    try {
      const data = await api(
        `/api/papers/${paperId}/summary${refresh ? '?refresh=true' : ''}`,
        { method: 'POST' },
      )
      if (seq !== requestRef.current) return
      setPaper(data?.paper || null)
      setSummary(data?.paper?.summary || '')
      setProvider(data?.provider || '')
    } catch (err) {
      if (seq !== requestRef.current) return
      if (err.status !== 401) setSummaryError(err.message)
    } finally {
      if (seq === requestRef.current) setLoading(false)
    }
  }

  useEffect(() => {
    if (!selectedId) return
    setSummary('')
    setProvider('')
    setPaper((current) => (current?.id === selectedId ? current : null))
    loadSummary(selectedId, false)
  }, [selectedId])

  const toggleFavorite = async () => {
    if (!paper || favoriteBusy) return
    setFavoriteBusy(true)
    setActionNote('')
    try {
      const data = await api(`/api/papers/${paper.id}/favorite`, {
        method: 'PATCH',
        body: { favorite: !paper.isFavorite },
      })
      const isFavorite = Boolean(data?.paper?.isFavorite)
      setPaper((current) => (current ? { ...current, isFavorite } : current))
      setPapers((list) =>
        list.map((item) => (item.id === paper.id ? { ...item, isFavorite } : item)),
      )
      setActionNote(isFavorite ? 'Added to favorites.' : 'Removed from favorites.')
    } catch (err) {
      setActionNote(err.message)
    } finally {
      setFavoriteBusy(false)
    }
  }

  const sections = classifySummarySentences(summary)
  const paperMeta = paper
    ? [paper.authors, paper.year, paper.venue].filter(Boolean).join(' • ') || paper.fileName || ''
    : ''
  const hasPapers = papers.length > 0

  return (
    <section className="screen-panel">
      <div className="page-header">
        <div className="page-breadcrumb">
          <button type="button" className="breadcrumb-btn" onClick={() => onNavigate?.('dashboard')}>
            <ChevronLeftIcon />
            <span>AI Summary</span>
          </button>
        </div>
        <h2 className="page-title">{paper?.title || 'AI Summary'}</h2>
        <p className="page-subtitle">
          {paperMeta ||
            (papersLoading ? 'Loading your papers...' : 'Select a paper to generate its summary')}
        </p>
      </div>

      {papersError && (
        <div className="dash-card summary-state" role="alert">
          <p className="summary-state-text">Could not load your papers: {papersError}</p>
          <button type="button" className="gap-find-btn" onClick={() => setReloadToken((value) => value + 1)}>
            Try Again
          </button>
        </div>
      )}

      {!papersError && papersLoading && (
        <div className="ai-summary">
          <div className="ai-header">
            <SparklesIcon active />
            <h3 className="ai-title">AI Summary</h3>
            <span className="ai-badge">Loading…</span>
          </div>
          <p className="ai-text">Loading your papers...</p>
        </div>
      )}

      {!papersError && !papersLoading && !hasPapers && (
        <div className="dash-card summary-state">
          <p className="summary-state-text">
            No papers yet. Upload a PDF first, then come back to see its AI summary here.
          </p>
          <button type="button" className="gap-find-btn" onClick={() => onNavigate?.('upload')}>
            Upload Paper
          </button>
        </div>
      )}

      {!papersError && !papersLoading && hasPapers && (
        <>
          <div className="dash-card summary-picker">
            <div className="gap-field summary-picker-field">
              <label htmlFor="summaryPaper">Paper to summarize</label>
              <select
                id="summaryPaper"
                value={selectedId ?? ''}
                onChange={(event) => setSelectedId(Number(event.target.value))}
              >
                {papers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="gap-find-btn summary-regenerate"
              onClick={() => loadSummary(selectedId, true)}
              disabled={loading || !selectedId}
            >
              <SparklesIcon active /> {loading ? 'Generating...' : 'Regenerate'}
            </button>
          </div>

          {summaryError && (
            <div className="dash-card summary-state" role="alert">
              <p className="summary-state-text">Could not generate summary: {summaryError}</p>
              <button type="button" className="gap-find-btn" onClick={() => loadSummary(selectedId, false)}>
                Try Again
              </button>
            </div>
          )}

          {!summaryError && loading && !summary && (
            <div className="ai-summary">
              <div className="ai-header">
                <SparklesIcon active />
                <h3 className="ai-title">AI Summary</h3>
                <span className="ai-badge">Generating…</span>
              </div>
              <p className="ai-text">Reading the paper and generating a summary...</p>
            </div>
          )}

          {!summaryError && summary && (
            <>
              <div className="cards-grid">
                <div className="card-column">
                  {SUMMARY_SECTIONS.slice(0, 2).map(({ key, title, Icon, iconBg }) => (
                    <Card key={key} title={title} Icon={Icon} iconBg={iconBg}>
                      {(sections[key].length
                        ? sections[key]
                        : ['Not clearly stated in the generated summary.']
                      ).map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </Card>
                  ))}
                </div>
                <div className="card-column">
                  {SUMMARY_SECTIONS.slice(2).map(({ key, title, Icon, iconBg }) => (
                    <Card key={key} title={title} Icon={Icon} iconBg={iconBg}>
                      {(sections[key].length
                        ? sections[key]
                        : ['Not clearly stated in the generated summary.']
                      ).map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </Card>
                  ))}
                </div>
              </div>

              <div className="ai-summary">
                <div className="ai-header">
                  <SparklesIcon active />
                  <h3 className="ai-title">AI Summary</h3>
                  <span className="ai-badge">{loading ? 'Regenerating…' : summaryProviderLabel(provider)}</span>
                </div>
                <p className="ai-text">{summary}</p>
                <button
                  type="button"
                  className="save-btn"
                  onClick={toggleFavorite}
                  disabled={favoriteBusy || !paper}
                >
                  <BookmarkIcon /> {paper?.isFavorite ? 'Saved to Favorites ✓' : 'Save to Favorites'}
                </button>
                {actionNote && <p className="ai-action-note">{actionNote}</p>}
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

// ---------- Screen: Related Papers (real) & Citation Network (still mock) ----------
const RelatedPapersScreen = ({ onNavigate, onOpenPaper }) => {
  const [papers, setPapers] = useState([])
  const [papersLoading, setPapersLoading] = useState(true)
  const [papersError, setPapersError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const [related, setRelated] = useState([])
  const [relatedLoading, setRelatedLoading] = useState(false)
  const [relatedError, setRelatedError] = useState('')
  const [relatedToken, setRelatedToken] = useState(0)

  useEffect(() => {
    let cancelled = false
    setPapersLoading(true)
    setPapersError('')
    api('/api/papers?limit=100&sort=newest')
      .then((data) => {
        if (cancelled) return
        const list = data?.papers || []
        setPapers(list)
        setSelectedId((current) => {
          if (current && list.some((item) => item.id === current)) return current
          return list[0]?.id ?? null
        })
      })
      .catch((err) => {
        if (!cancelled) setPapersError(err.message)
      })
      .finally(() => {
        if (!cancelled) setPapersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  useEffect(() => {
    if (!selectedId) {
      setRelated([])
      return undefined
    }
    let cancelled = false
    setRelatedLoading(true)
    setRelatedError('')
    api(`/api/papers/${selectedId}/related?limit=8`)
      .then((data) => {
        if (cancelled) return
        setRelated(data?.related || [])
      })
      .catch((err) => {
        if (cancelled || err.status === 401) return
        setRelatedError(err.message)
        setRelated([])
      })
      .finally(() => {
        if (!cancelled) setRelatedLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedId, relatedToken])

  const selectedPaper = papers.find((paper) => paper.id === selectedId)
  const optionLabel = (paper) => (paper.year ? `${paper.title} (${paper.year})` : paper.title)

  return (
    <section className="screen-panel related-screen">
      <div className="panel-header">
        <div className="page-breadcrumb">
          <button
            type="button"
            className="breadcrumb-btn"
            onClick={() => onNavigate?.('dashboard')}
          >
            <ChevronLeftIcon />
            <span>Dashboard</span>
          </button>
        </div>
        <h2 className="panel-title">Related Papers</h2>
        <p className="panel-subtitle">
          Discover papers in your library with similar topics and terminology.
        </p>
      </div>

      {papersLoading && (
        <div className="dash-card summary-state">
          <p className="summary-state-text">Loading your papers...</p>
        </div>
      )}

      {!papersLoading && papersError && (
        <div className="dash-card summary-state" role="alert">
          <p className="summary-state-text">Could not load your papers: {papersError}</p>
          <button
            type="button"
            className="gap-find-btn"
            onClick={() => setReloadToken((value) => value + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      {!papersLoading && !papersError && papers.length < 2 && (
        <div className="dash-card summary-state">
          <p className="summary-state-text">
            Upload at least two papers to see related papers from your library.
          </p>
          <button
            type="button"
            className="gap-find-btn"
            onClick={() => onNavigate?.('upload')}
          >
            Upload Paper
          </button>
        </div>
      )}

      {!papersLoading && !papersError && papers.length >= 2 && (
        <>
          <div className="dash-card related-picker">
            <div className="gap-field">
              <label htmlFor="relatedPaper">Find papers related to</label>
              <select
                id="relatedPaper"
                value={selectedId ?? ''}
                onChange={(event) => setSelectedId(Number(event.target.value))}
              >
                {papers.map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {optionLabel(paper)}
                  </option>
                ))}
              </select>
            </div>
            <p className="related-picker-note">
              Ranked by TF-IDF cosine similarity using each paper&apos;s title and extracted text.
            </p>
          </div>

          <div className="panel related-papers-panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">Related Papers</h3>
                <p className="panel-subtitle">
                  Similar to: {selectedPaper?.title || 'selected paper'}
                </p>
              </div>
              <span className="panel-count">
                {relatedLoading ? 'Searching…' : `${related.length} found`}
              </span>
            </div>

            {relatedLoading && (
              <div className="related-state">
                <p className="gap-status-text">Finding related papers...</p>
              </div>
            )}

            {!relatedLoading && relatedError && (
              <div className="related-state" role="alert">
                <p className="gap-status-text">
                  Could not load related papers: {relatedError}
                </p>
                <button
                  type="button"
                  className="gap-find-btn"
                  onClick={() => setRelatedToken((value) => value + 1)}
                >
                  Try Again
                </button>
              </div>
            )}

            {!relatedLoading && !relatedError && related.length === 0 && (
              <div className="related-state">
                <p className="gap-status-text">
                  No related papers found in your library yet. Upload more papers on similar
                  topics, or try selecting a different paper.
                </p>
              </div>
            )}

            {!relatedLoading && !relatedError && related.length > 0 && (
              <div className="paper-list">
                {related.map((paper) => (
                  <article className="paper-card related-card" key={paper.id}>
                    <div className="related-card-head">
                      <h4 className="related-card-title">{paper.title}</h4>
                      <span
                        className="related-score"
                        title="TF-IDF cosine similarity score"
                      >
                        {paper.score}% match
                      </span>
                    </div>
                    <p className="related-meta">{paperMetaLine(paper)}</p>
                    {paper.sharedKeywords?.length > 0 && (
                      <div className="related-keywords">
                        <span className="related-keywords-label">Shared keywords</span>
                        <div className="paper-tags">
                          {paper.sharedKeywords.map((keyword) => (
                            <span className="paper-tag" key={keyword}>
                              {keyword}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="related-card-actions">
                      <button
                        type="button"
                        className="view-paper-btn"
                        onClick={() => onOpenPaper?.(paper.id)}
                      >
                        Open AI Summary <ExternalLinkIcon />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

// ---------- Screen: Real Citation Network (OpenAlex) ----------
const formatCitationCount = (value) => {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? count.toLocaleString('en-US') : '0'
}

const splitCitationLabel = (value, maxChars, maxLines) => {
  const words = String(value || 'Untitled')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const lines = []
  let current = ''
  for (const word of words) {
    const clipped = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word
    const next = current ? `${current} ${clipped}` : clipped
    if (next.length <= maxChars || !current) {
      current = next
    } else {
      lines.push(current)
      current = clipped
      if (lines.length === maxLines) break
    }
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (!lines.length) return ['Untitled']
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1]
    lines[maxLines - 1] = last.length >= maxChars ? `${last.slice(0, maxChars - 1)}…` : `${last}…`
  }
  return lines
}

const radialPositions = (count, startDeg, endDeg, radius = 170) => {
  if (!count) return []
  const angles =
    count === 1
      ? [(startDeg + endDeg) / 2]
      : Array.from(
          { length: count },
          (_, index) => startDeg + ((endDeg - startDeg) * index) / (count - 1)
        )
  return angles.map((deg) => {
    const rad = (deg * Math.PI) / 180
    return { cx: 250 + radius * Math.cos(rad), cy: 250 + radius * Math.sin(rad) }
  })
}

const RealCitationNode = ({ item, cx, cy, tone }) => {
  const lines = splitCitationLabel(item.title, 10, 3)
  const r = 34
  return (
    <g>
      <title>{`${item.title}${item.year ? ` (${item.year})` : ''}`}</title>
      <line
        x1={cx}
        y1={cy}
        x2={250}
        y2={250}
        stroke={tone === 'reference' ? '#5a4fcf' : '#94a3b8'}
        strokeWidth="1.5"
        opacity="0.55"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={tone === 'reference' ? '#ffffff' : '#f8fafc'}
        stroke={tone === 'reference' ? '#5a4fcf' : '#94a3b8'}
        strokeWidth="2"
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        fill="#0f172a"
        fontSize="7.5"
        fontWeight="600"
        pointerEvents="none"
      >
        {lines.map((line, index) => (
          <tspan
            key={index}
            x={cx}
            y={cy - ((lines.length - 1) * 4.6) + index * 9.2 + 2.6}
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

const CitationCard = ({ item }) => (
  <article className="citation-card">
    <div className="citation-card-head">
      <h4 className="citation-card-title">{item.title}</h4>
      <span className="citation-count-badge">{formatCitationCount(item.citedByCount)} cited</span>
    </div>
    <p className="citation-card-meta">
      {[item.authors, item.year, item.venue].filter(Boolean).join(' • ') ||
        'Author details not listed on OpenAlex'}
    </p>
    {item.openAlexUrl && (
      <a
        className="citation-link"
        href={item.openAlexUrl}
        target="_blank"
        rel="noreferrer"
      >
        Open on OpenAlex <ExternalLinkIcon />
      </a>
    )}
  </article>
)

const CitationListPanel = ({ title, subtitle, items, totalCount, emptyText }) => (
  <div className="panel citation-list-panel">
    <div className="panel-header">
      <div>
        <h3 className="panel-title">{title}</h3>
        <p className="panel-subtitle">{subtitle}</p>
      </div>
      <span className="panel-count">
        {items.length} of {formatCitationCount(totalCount)}
      </span>
    </div>
    {items.length > 0 ? (
      <div className="citation-card-list">
        {items.map((item, index) => (
          <CitationCard key={`${item.id || item.title}-${index}`} item={item} />
        ))}
      </div>
    ) : (
      <div className="citation-list-empty">
        <p className="gap-status-text">{emptyText}</p>
      </div>
    )}
  </div>
)

const CitationNetworkScreen = ({ onNavigate }) => {
  const [papers, setPapers] = useState([])
  const [papersLoading, setPapersLoading] = useState(true)
  const [papersError, setPapersError] = useState('')
  const [papersReloadToken, setPapersReloadToken] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const [citation, setCitation] = useState(null)
  const [citationLoading, setCitationLoading] = useState(false)
  const [citationError, setCitationError] = useState('')
  const [citationReloadToken, setCitationReloadToken] = useState(0)

  useEffect(() => {
    let cancelled = false
    setPapersLoading(true)
    setPapersError('')
    api('/api/papers?limit=100&sort=newest')
      .then((data) => {
        if (cancelled) return
        const list = data?.papers || []
        setPapers(list)
        setSelectedId((current) => {
          if (current && list.some((item) => item.id === current)) return current
          return list[0]?.id ?? null
        })
      })
      .catch((err) => {
        if (!cancelled) setPapersError(err.message)
      })
      .finally(() => {
        if (!cancelled) setPapersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [papersReloadToken])

  useEffect(() => {
    if (!selectedId) {
      setCitation(null)
      setCitationError('')
      return undefined
    }
    let cancelled = false
    setCitationLoading(true)
    setCitationError('')
    setCitation(null)
    api(`/api/citations/${selectedId}?limit=6`)
      .then((data) => {
        if (!cancelled) setCitation(data)
      })
      .catch((err) => {
        if (cancelled || err.status === 401) return
        setCitationError(err.message)
      })
      .finally(() => {
        if (!cancelled) setCitationLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedId, citationReloadToken])

  const selectedPaper = papers.find((paper) => paper.id === selectedId)
  const optionLabel = (paper) => (paper.year ? `${paper.title} (${paper.year})` : paper.title)
  const work = citation?.work || null
  const graphRefs = (citation?.references || []).slice(0, 4)
  const graphCiting = (citation?.citedBy || []).slice(0, 4)
  const refPositions = radialPositions(graphRefs.length, 120, 240)
  const citingPositions = radialPositions(graphCiting.length, -60, 60)
  const centralLines = splitCitationLabel(work?.title || selectedPaper?.title || 'Paper', 12, 4)

  return (
    <section className="screen-panel citation-screen">
      <div className="panel-header">
        <div className="page-breadcrumb">
          <button
            type="button"
            className="breadcrumb-btn"
            onClick={() => onNavigate?.('dashboard')}
          >
            <ChevronLeftIcon />
            <span>Dashboard</span>
          </button>
        </div>
        <h2 className="panel-title">Related Papers & Citation Network</h2>
        <p className="panel-subtitle">
          Explore real citation connections for your papers using the free OpenAlex scholarly index.
        </p>
      </div>

      {papersLoading && (
        <div className="dash-card summary-state">
          <p className="summary-state-text">Loading your papers...</p>
        </div>
      )}

      {!papersLoading && papersError && (
        <div className="dash-card summary-state" role="alert">
          <p className="summary-state-text">Could not load your papers: {papersError}</p>
          <button
            type="button"
            className="gap-find-btn"
            onClick={() => setPapersReloadToken((value) => value + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      {!papersLoading && !papersError && papers.length === 0 && (
        <div className="dash-card summary-state">
          <p className="summary-state-text">
            Upload a paper first to look up its citation network on OpenAlex.
          </p>
          <button
            type="button"
            className="gap-find-btn"
            onClick={() => onNavigate?.('upload')}
          >
            Upload Paper
          </button>
        </div>
      )}

      {!papersLoading && !papersError && papers.length > 0 && (
        <>
          <div className="dash-card related-picker citation-picker">
            <div className="gap-field">
              <label htmlFor="citationPaper">Show citation network for</label>
              <select
                id="citationPaper"
                value={selectedId ?? ''}
                onChange={(event) => setSelectedId(Number(event.target.value))}
              >
                {papers.map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {optionLabel(paper)}
                  </option>
                ))}
              </select>
            </div>
            <p className="related-picker-note">
              OpenAlex is a free, open scholarly index (no API key needed). Only a DOI or very
              close title match is used, so another paper&apos;s citations are never shown.
            </p>
          </div>

          {citationLoading && (
            <div className="dash-card gap-placeholder" aria-live="polite">
              <p className="gap-status-text">Looking up citations on OpenAlex...</p>
            </div>
          )}

          {!citationLoading && citationError && (
            <div className="dash-card summary-state" role="alert">
              <p className="summary-state-text">
                Could not load citation data: {citationError}
              </p>
              <button
                type="button"
                className="gap-find-btn"
                onClick={() => setCitationReloadToken((value) => value + 1)}
              >
                Try Again
              </button>
            </div>
          )}

          {!citationLoading && !citationError && citation && !citation.found && (
            <div className="dash-card citation-unmatched">
              <h3 className="gap-card-title">No confident OpenAlex match</h3>
              <p className="gap-status-text">{citation.message}</p>
              {citation.suggestions?.length > 0 && (
                <div className="citation-suggestions">
                  <p className="citation-suggestions-label">Closest titles on OpenAlex</p>
                  {citation.suggestions.map((item) => (
                    <a
                      key={item.id}
                      className="citation-suggestion"
                      href={item.openAlexUrl || item.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>
                        {item.title}
                        {item.year ? ` (${item.year})` : ''}
                      </span>
                      <ExternalLinkIcon />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {!citationLoading && !citationError && citation && citation.found && work && (
            <>
              <div className="panel citation-network-panel">
                <div className="panel-header">
                  <div>
                    <h3 className="panel-title">Citation Network</h3>
                    <p className="panel-subtitle">
                      {citation.match === 'doi' ? 'Matched by DOI' : 'Matched by title'} on OpenAlex
                      {' • '}
                      {work.year || 'Year not listed'}
                      {work.venue ? ` • ${work.venue}` : ''}
                    </p>
                  </div>
                  <span className="panel-count">OpenAlex</span>
                </div>

                <div className="network-visualizer">
                  <svg
                    className="network-svg"
                    viewBox="0 0 500 500"
                    role="img"
                    aria-label={`Citation network for ${work.title}`}
                  >
                    <circle
                      cx="250"
                      cy="250"
                      r="46"
                      fill="#5a4fcf"
                      stroke="#7a6ee6"
                      strokeWidth="3"
                    />
                    <text
                      x="250"
                      y="250"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="8.5"
                      fontWeight="700"
                      pointerEvents="none"
                    >
                      {centralLines.map((line, index) => (
                        <tspan
                          key={index}
                          x="250"
                          y={250 - ((centralLines.length - 1) * 4.8) + index * 9.6 + 2.8}
                        >
                          {line}
                        </tspan>
                      ))}
                    </text>

                    {graphRefs.map((item, index) => (
                      <RealCitationNode
                        key={`ref-${item.id || index}`}
                        item={item}
                        cx={refPositions[index]?.cx}
                        cy={refPositions[index]?.cy}
                        tone="reference"
                      />
                    ))}
                    {graphCiting.map((item, index) => (
                      <RealCitationNode
                        key={`citing-${item.id || index}`}
                        item={item}
                        cx={citingPositions[index]?.cx}
                        cy={citingPositions[index]?.cy}
                        tone="citing"
                      />
                    ))}
                  </svg>

                  <div className="network-stats">
                    <span className="stat-item">
                      <span className="stat-dot related" /> References:{' '}
                      {formatCitationCount(citation.referencedCount)} (showing{' '}
                      {citation.references.length})
                    </span>
                    <span className="stat-separator">•</span>
                    <span className="stat-item">
                      <span className="stat-dot cited" /> Cited by:{' '}
                      {formatCitationCount(citation.citedByCount)}
                    </span>
                  </div>

                  <div className="network-legend">
                    <span className="legend-item">
                      <span className="stat-dot related" /> Referenced work
                    </span>
                    <span className="legend-item">
                      <span className="stat-dot cited" /> Citing work
                    </span>
                  </div>
                </div>
              </div>

              <div className="citation-lists">
                <CitationListPanel
                  title="References"
                  subtitle="Works cited by this paper"
                  items={citation.references || []}
                  totalCount={citation.referencedCount}
                  emptyText="OpenAlex has no listed references for this paper."
                />
                <CitationListPanel
                  title="Cited By"
                  subtitle="Works that cite this paper"
                  items={citation.citedBy || []}
                  totalCount={citation.citedByCount}
                  emptyText="No citing works are listed on OpenAlex yet."
                />
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

// ---------- Screen: Compare Papers ----------
const COMPARE_FIELDS = [
  { key: 'methodology', label: 'Methodology' },
  { key: 'dataset', label: 'Dataset' },
  { key: 'results', label: 'Results' },
  { key: 'limitations', label: 'Limitations' },
]

const compareProviderLabel = (provider) => {
  if (provider === 'gemini') return 'Generated by Gemini AI'
  if (provider === 'offline') return 'Generated offline (TF-IDF + extractive)'
  return 'Generated offline'
}

const paperMetaLine = (paper) =>
  [paper?.authors, paper?.year, paper?.venue].filter(Boolean).join(' • ') ||
  (paper?.createdAt ? `Uploaded ${formatPaperDate(paper.createdAt)}` : 'Uploaded paper')

const ComparePapersScreen = ({ onNavigate, onViewGap }) => {
  const [papers, setPapers] = useState([])
  const [papersLoading, setPapersLoading] = useState(true)
  const [papersError, setPapersError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [paper1, setPaper1] = useState('')
  const [paper2, setPaper2] = useState('')
  const [comparison, setComparison] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setPapersLoading(true)
    setPapersError('')
    api('/api/papers?limit=100&sort=newest')
      .then((data) => {
        if (cancelled) return
        const list = data?.papers || []
        setPapers(list)
        setPaper1((current) => {
          if (current && list.some((item) => String(item.id) === String(current))) return current
          return list[0] ? String(list[0].id) : ''
        })
        setPaper2((current) => {
          if (current && list.some((item) => String(item.id) === String(current))) return current
          return list[1] ? String(list[1].id) : ''
        })
      })
      .catch((err) => {
        if (!cancelled) setPapersError(err.message)
      })
      .finally(() => {
        if (!cancelled) setPapersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const samePaper = Boolean(paper1 && paper2 && paper1 === paper2)
  const canCompare = Boolean(paper1 && paper2 && !samePaper && !loading)
  const optionLabel = (paper) => (paper.year ? `${paper.title} (${paper.year})` : paper.title)

  const selectPaper = (setter, value) => {
    setter(value)
    setComparison(null)
    setError('')
  }

  const handleCompare = async () => {
    if (!canCompare) return
    setLoading(true)
    setError('')
    setComparison(null)
    try {
      const data = await api('/api/compare', {
        method: 'POST',
        body: { paperId1: Number(paper1), paperId2: Number(paper2) },
      })
      setComparison(data)
    } catch (err) {
      if (err.status !== 401) setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const comparedPapers = comparison?.papers || []
  const result = comparison?.result || null

  return (
    <section className="compare-screen">
      {/* Page hero */}
      <div className="compare-hero">
        <h1 className="compare-hero-title">Compare Papers</h1>
        <p className="compare-hero-subtitle">
          Compare key insights across your research papers to identify similarities and gaps
        </p>
      </div>

      {/* Paper selector */}
      <div className="dash-card compare-select-card">
        <h3 className="gap-card-title">
          <SparkleLineIcon /> Select Papers to Compare
        </h3>

        {papersLoading && <p className="gap-status-text">Loading your papers...</p>}

        {!papersLoading && papersError && (
          <div className="gap-status-box" role="alert">
            <p className="gap-status-text">Could not load your papers: {papersError}</p>
            <button
              type="button"
              className="gap-find-btn"
              onClick={() => setReloadToken((value) => value + 1)}
            >
              Try Again
            </button>
          </div>
        )}

        {!papersLoading && !papersError && papers.length < 2 && (
          <div className="gap-status-box">
            <p className="gap-status-text">
              You need at least two uploaded papers to compare. Upload one more PDF to continue.
            </p>
            <button
              type="button"
              className="gap-find-btn"
              onClick={() => onNavigate?.('upload')}
            >
              Upload Paper
            </button>
          </div>
        )}

        {!papersLoading && !papersError && papers.length >= 2 && (
          <>
            <div className="gap-select-row">
              <div className="gap-field">
                <label htmlFor="comparePaper1">Paper 1</label>
                <select
                  id="comparePaper1"
                  value={paper1}
                  onChange={(event) => selectPaper(setPaper1, event.target.value)}
                >
                  {papers.map((paper) => (
                    <option key={paper.id} value={String(paper.id)}>
                      {optionLabel(paper)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gap-field">
                <label htmlFor="comparePaper2">Paper 2</label>
                <select
                  id="comparePaper2"
                  value={paper2}
                  onChange={(event) => selectPaper(setPaper2, event.target.value)}
                >
                  {papers.map((paper) => (
                    <option key={paper.id} value={String(paper.id)}>
                      {optionLabel(paper)}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="gap-find-btn compare-run-btn"
                onClick={handleCompare}
                disabled={!canCompare}
              >
                {loading ? 'Comparing...' : 'Compare Papers'}
              </button>
            </div>
            {samePaper && (
              <p className="gap-inline-error" role="alert">
                Please select two different papers.
              </p>
            )}
            {error && (
              <p className="gap-inline-error" role="alert">
                {error}
              </p>
            )}
          </>
        )}
      </div>

      {loading && !comparison && (
        <div className="dash-card gap-placeholder" aria-live="polite">
          <p className="gap-status-text">
            Comparing both papers... this can take a few seconds.
          </p>
        </div>
      )}

      {!loading && !comparison && !error && papers.length >= 2 && (
        <div className="dash-card gap-placeholder">
          <p className="gap-status-text">
            Select two papers above and click &quot;Compare Papers&quot; to see their similarity,
            shared themes, differences and a field-by-field comparison.
          </p>
        </div>
      )}

      {/* Real comparison result */}
      {comparison && result && (
        <>
          <div className="compare-panel">
            <div className="compare-panel-header">
              <div>
                <h2 className="compare-panel-title">Paper Comparison</h2>
                <p className="compare-provider">{compareProviderLabel(comparison.provider)}</p>
              </div>
              <span
                className="compare-count-badge"
                title="TF-IDF cosine similarity between the two papers"
              >
                {comparison.similarity}% Similarity
              </span>
            </div>

            <div className="compare-table-wrap">
              <div className="compare-table">
                <div className="compare-table-head">
                  <div>Paper</div>
                  {COMPARE_FIELDS.map((field) => (
                    <div key={field.key}>{field.label}</div>
                  ))}
                </div>

                {comparedPapers.map((paper, index) => (
                  <div className="compare-row" key={paper.id}>
                    <div className="compare-cell compare-paper-cell">
                      <span className="compare-file-icon">
                        <FileIcon />
                      </span>
                      <div className="compare-paper-info">
                        <h4>{paper.title}</h4>
                        <p>{paperMetaLine(paper)}</p>
                      </div>
                    </div>
                    {COMPARE_FIELDS.map((field) => (
                      <div className="compare-cell" key={field.key}>
                        <p>{result.comparison?.[field.key]?.[index === 0 ? 'paper1' : 'paper2']}</p>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {result.commonThemes?.length > 0 && (
              <div className="compare-themes">
                <span className="compare-themes-label">Common Themes</span>
                <div className="compare-theme-list">
                  {result.commonThemes.map((theme) => (
                    <span className="compare-theme-chip" key={theme}>
                      {theme}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="gap-analysis">
            <div className="gap-analysis-inner">
              <div className="gap-main">
                <div className="gap-heading">
                  <TargetLargeIcon />
                  <h2 className="gap-title">Comparison Takeaways</h2>
                </div>
                <p className="gap-subtitle">
                  How these two papers relate and where they diverge:
                </p>
                <ul className="gap-list">
                  {(result.differences || []).map((difference) => (
                    <li key={difference}>{difference}</li>
                  ))}
                </ul>
                <p className="compare-verdict">{result.verdict}</p>
              </div>

              <button className="directions-btn" onClick={onViewGap}>
                View Research Gap <ArrowRightIcon />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

// ---------- Screen: Research Gap ----------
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

const ResearchGapScreen = ({ onNavigate }) => {
  const [papers, setPapers] = useState([])
  const [papersLoading, setPapersLoading] = useState(true)
  const [papersError, setPapersError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [paper1, setPaper1] = useState('')
  const [paper2, setPaper2] = useState('')
  const [result, setResult] = useState(null)
  const [provider, setProvider] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setPapersLoading(true)
    setPapersError('')
    api('/api/papers?limit=100&sort=newest')
      .then((data) => {
        if (cancelled) return
        const list = data?.papers || []
        setPapers(list)
        setPaper1(list[0] ? String(list[0].id) : '')
        setPaper2(list[1] ? String(list[1].id) : '')
      })
      .catch((err) => {
        if (!cancelled) setPapersError(err.message)
      })
      .finally(() => {
        if (!cancelled) setPapersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const samePaper = Boolean(paper1 && paper2 && paper1 === paper2)
  const canAnalyze = Boolean(paper1 && paper2 && !samePaper && !loading)

  const handleFindGap = async () => {
    if (!canAnalyze) return
    setLoading(true)
    setError('')
    try {
      const data = await api('/api/research-gap', {
        method: 'POST',
        body: { paperId1: Number(paper1), paperId2: Number(paper2) },
      })
      setResult(data?.result || null)
      setProvider(data?.provider || '')
    } catch (err) {
      if (err.status !== 401) setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const radius = 68
  const circumference = 2 * Math.PI * radius
  const offset = result ? circumference - (result.score / 100) * circumference : circumference
  const optionLabel = (paper) => (paper.year ? `${paper.title} (${paper.year})` : paper.title)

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

        {papersLoading && <p className="gap-status-text">Loading your papers...</p>}

        {!papersLoading && papersError && (
          <div className="gap-status-box" role="alert">
            <p className="gap-status-text">Could not load your papers: {papersError}</p>
            <button type="button" className="gap-find-btn" onClick={() => setReloadToken((value) => value + 1)}>
              Try Again
            </button>
          </div>
        )}

        {!papersLoading && !papersError && papers.length < 2 && (
          <div className="gap-status-box">
            <p className="gap-status-text">
              You need at least two uploaded papers to find a research gap. Upload one more PDF to continue.
            </p>
            <button type="button" className="gap-find-btn" onClick={() => onNavigate?.('upload')}>
              Upload Paper
            </button>
          </div>
        )}

        {!papersLoading && !papersError && papers.length >= 2 && (
          <>
            <div className="gap-select-row">
              <div className="gap-field">
                <label htmlFor="gapPaper1">Paper 1</label>
                <select id="gapPaper1" value={paper1} onChange={(event) => setPaper1(event.target.value)}>
                  {papers.map((paper) => (
                    <option key={paper.id} value={String(paper.id)}>
                      {optionLabel(paper)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gap-field">
                <label htmlFor="gapPaper2">Paper 2</label>
                <select id="gapPaper2" value={paper2} onChange={(event) => setPaper2(event.target.value)}>
                  {papers.map((paper) => (
                    <option key={paper.id} value={String(paper.id)}>
                      {optionLabel(paper)}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="gap-find-btn" onClick={handleFindGap} disabled={!canAnalyze}>
                <SparkleLineIcon /> {loading ? 'Analyzing...' : 'Find Research Gap'}
              </button>
            </div>
            {samePaper && (
              <p className="gap-inline-error" role="alert">Please select two different papers.</p>
            )}
            {error && (
              <p className="gap-inline-error" role="alert">{error}</p>
            )}
          </>
        )}
      </div>

      {loading && !result && (
        <div className="dash-card gap-placeholder" aria-live="polite">
          <p className="gap-status-text">Analyzing both papers... this can take a few seconds.</p>
        </div>
      )}

      {!loading && !result && (
        <div className="dash-card gap-placeholder">
          <p className="gap-status-text">
            Select two papers above and click &quot;Find Research Gap&quot; to see identified gaps, future
            research directions and an overall gap score.
          </p>
        </div>
      )}

      {/* Identified gaps */}
      {result && (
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
      )}

      {/* Future directions + gap score */}
      {result && (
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
            <p className="gap-provider-note">
              {provider === 'gemini'
                ? 'Generated by Gemini AI'
                : 'Generated offline (heuristic analysis)'}
            </p>
          </section>
        </div>
      )}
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
  const [uploads, setUploads] = useState([])
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [loadingRecent, setLoadingRecent] = useState(true)
  const [importMode, setImportMode] = useState('doi')
  const [importValue, setImportValue] = useState('')
  const [importError, setImportError] = useState('')
  const [importing, setImporting] = useState(false)
  const inputRef = useRef(null)

  const updateUpload = (id, patch) => {
    setUploads((list) => list.map((upload) => (upload.id === id ? { ...upload, ...patch } : upload)))
  }

  // Show the papers already saved in the library (newest first).
  useEffect(() => {
    let cancelled = false
    api('/api/papers?limit=5&sort=newest')
      .then((data) => {
        if (cancelled) return
        const recent = (data?.papers || []).map((paper) => ({
          id: `paper-${paper.id}`,
          paperId: paper.id,
          name: paper.fileName || `${paper.title}.pdf`,
          title: paper.title,
          size: '',
          progress: 100,
          state: 'done',
        }))
        setUploads((list) => {
          const seen = new Set(list.map((upload) => upload.id))
          return [...list, ...recent.filter((upload) => !seen.has(upload.id))]
        })
      })
      .catch(() => {
        // The api helper already handles 401 (session cleared + redirect).
      })
      .finally(() => {
        if (!cancelled) setLoadingRecent(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const startUpload = (file, id) => {
    uploadPaper(file, (progress) => {
      updateUpload(id, { progress: Math.max(progress, 3) })
    })
      .then((data) => {
        updateUpload(id, {
          progress: 100,
          state: 'done',
          paperId: data?.paper?.id,
          title: data?.paper?.title,
        })
      })
      .catch((err) => {
        updateUpload(id, {
          state: 'error',
          error: err.message,
          progress: 0,
        })
      })
  }

  const startImport = async () => {
    const value = importValue.trim()
    if (!value) {
      setImportError(
        importMode === 'doi'
          ? 'Enter a DOI, for example 10.48550/arXiv.1706.03762'
          : 'Enter a PDF or arXiv link, for example https://arxiv.org/abs/1706.03762',
      )
      return
    }
    setImportError('')
    setImporting(true)
    const entryId = `import-${Date.now()}-${Math.random().toString(36).slice(2)}`
    const label = importMode === 'doi' ? `DOI: ${value}` : value
    setUploads((list) => [
      {
        id: entryId,
        name: label,
        size: '',
        progress: 60,
        state: 'importing',
        title: importMode === 'doi' ? 'Looking up DOI on OpenAlex...' : 'Downloading PDF...',
      },
      ...list,
    ])
    try {
      const data = await api('/api/papers/import', {
        method: 'POST',
        body: importMode === 'doi' ? { doi: value } : { url: value },
      })
      const paper = data?.paper
      updateUpload(entryId, {
        state: 'done',
        progress: 100,
        paperId: paper?.id,
        title: paper?.title,
        name: paper?.fileName || paper?.title || label,
      })
      setImportValue('')
    } catch (err) {
      if (err.status !== 401) {
        updateUpload(entryId, {
          state: 'error',
          progress: 0,
          error: err.message,
        })
      }
    } finally {
      setImporting(false)
    }
  }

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

    const entries = accepted.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      size: formatUploadSize(file.size),
      progress: 0,
      state: 'uploading',
    }))

    setUploads((list) => [...entries, ...list])
    entries.forEach((entry, index) => startUpload(accepted[index], entry.id))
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

      <div className="upload-import-card">
        <div className="upload-import-head">
          <h3 className="upload-import-title">Or add by DOI / URL</h3>
          <div className="upload-import-tabs" role="tablist" aria-label="Import method">
            <button
              type="button"
              role="tab"
              aria-selected={importMode === 'doi'}
              className={`upload-import-tab${importMode === 'doi' ? ' is-active' : ''}`}
              onClick={() => {
                setImportMode('doi')
                setImportError('')
              }}
            >
              DOI
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={importMode === 'url'}
              className={`upload-import-tab${importMode === 'url' ? ' is-active' : ''}`}
              onClick={() => {
                setImportMode('url')
                setImportError('')
              }}
            >
              URL
            </button>
          </div>
        </div>
        <form
          className="upload-import-form"
          onSubmit={(event) => {
            event.preventDefault()
            startImport()
          }}
        >
          <input
            type="text"
            className="upload-import-input"
            value={importValue}
            onChange={(event) => setImportValue(event.target.value)}
            placeholder={
              importMode === 'doi'
                ? '10.48550/arXiv.1706.03762 or https://doi.org/...'
                : 'https://arxiv.org/abs/1706.03762 or direct .pdf link'
            }
            aria-label={importMode === 'doi' ? 'Paper DOI' : 'Paper URL'}
            disabled={importing}
          />
          <button type="submit" className="upload-import-btn" disabled={importing}>
            {importing ? 'Adding...' : 'Add Paper'}
          </button>
        </form>
        <p className="upload-import-hint">
          {importMode === 'doi'
            ? 'Paste a DOI registered on OpenAlex. If an open-access PDF exists it is downloaded; otherwise the abstract is saved.'
            : 'Paste a direct PDF link or an arXiv abs/pdf link. Publisher pages that need a login cannot be imported.'}
        </p>
        {importError && (
          <p className="upload-import-error" role="alert">
            {importError}
          </p>
        )}
      </div>

      <div className="upload-list-head">
        <h3 className="upload-list-title">Uploads</h3>
        <span className="upload-count-badge">{uploads.length} files</span>
      </div>

      <div className="upload-list-card">
        {uploads.length === 0 && (
          <p className="upload-empty">
            {loadingRecent ? 'Loading your papers...' : 'No papers uploaded yet. Drop a PDF above to get started.'}
          </p>
        )}
        {uploads.map((upload) => {
          const done = upload.state === 'done'
          const failed = upload.state === 'error'
          const importingRow = upload.state === 'importing'
          return (
            <div
              key={upload.id}
              className={`upload-row${done ? ' is-done' : ''}${failed ? ' is-error' : ''}${importingRow ? ' is-importing' : ''}`}
            >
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
                <p className="upload-row-name" title={upload.name}>{upload.name}</p>
                <p className="upload-row-meta" title={failed ? upload.error : upload.title}>
                  {failed
                    ? upload.error
                    : done
                      ? `${upload.size ? `${upload.size} • ` : ''}${upload.title ? `Saved: ${upload.title}` : 'Saved in library'}`
                      : importingRow
                        ? upload.title || 'Importing...'
                        : `${upload.size} • Uploading...`}
                </p>
              </div>
              <div className="upload-row-progress">
                <span className="upload-row-percent">
                  {failed ? 'Failed' : importingRow ? `${upload.progress}%` : done ? `✓${upload.progress}%` : `${upload.progress}%`}
                </span>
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
              <button type="button" className="upload-remove" aria-label={`Remove ${upload.name} from list`} onClick={() => removeUpload(upload.id)}>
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
const QUICK_ACTIONS = [
  { key: 'upload', title: 'Upload Paper', subtitle: 'Add new research', tone: 'purple', Icon: UploadIcon },
  { key: 'compare', title: 'Compare Papers', subtitle: 'Find similarities', tone: 'green', Icon: CompareIcon },
  { key: 'gap', title: 'Find Research Gap', subtitle: 'Discover gaps', tone: 'purple', Icon: ResearchIcon },
  { key: 'summary', title: 'Get AI Summary', subtitle: 'Summarize instantly', tone: 'purple', Icon: SparklesIcon },
]

const parseUtcValue = (value) => {
  if (!value) return null
  const date = new Date(`${String(value).replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

const formatPaperDate = (value) => {
  const date = parseUtcValue(value)
  if (!date) return ''
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const formatJoinedDate = (value) => {
  const date = parseUtcValue(value)
  if (!date) return '—'
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

const buildDashboardInsights = (stats, recentPapers) => {
  if (!stats) return []
  if (stats.totalPapers === 0) {
    return [
      'Upload your first PDF to start building insights.',
      'Use AI Summary to get an instant overview of any paper.',
      'Once you have two papers, try Find Research Gap.',
    ]
  }
  const items = [
    `${stats.totalSummaries} of ${stats.totalPapers} paper${stats.totalPapers === 1 ? '' : 's'} summarized.`,
  ]
  if (stats.totalGapAnalyses > 0) {
    items.push(
      `${stats.totalGapAnalyses} research gap analys${stats.totalGapAnalyses === 1 ? 'is' : 'es'} completed.`,
    )
  } else {
    items.push('Try Find Research Gap on two papers to spot opportunities.')
  }
  if (stats.totalFavorites > 0) {
    items.push(
      `${stats.totalFavorites} paper${stats.totalFavorites === 1 ? '' : 's'} marked as favorite.`,
    )
  } else if (recentPapers?.[0]?.title) {
    items.push(`Latest upload: ${recentPapers[0].title}`)
  }
  return items
}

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

const DashboardScreen = ({ onNavigate, userName, onOpenPaper }) => {
  const [range, setRange] = useState('7D')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [downloadingId, setDownloadingId] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api('/api/dashboard')
      .then((response) => {
        if (!cancelled) setData(response)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const stats = data?.stats || null
  const recentPapers = data?.recentPapers || []
  const activity = data?.activity?.[range] || { labels: [], values: [] }
  const values = activity.values || []
  const maxValue = values.length ? Math.max(...values) : 0
  const tickStep = Math.max(1, Math.ceil(maxValue / 4))
  const chart = {
    width: 560,
    height: 230,
    left: 34,
    right: 18,
    top: 18,
    bottom: 42,
    max: tickStep * 4,
  }
  const plotWidth = chart.width - chart.left - chart.right
  const plotHeight = chart.height - chart.top - chart.bottom
  const points = values.map((value, index) => ({
    value,
    x: chart.left + (plotWidth / Math.max(1, values.length - 1)) * index,
    y: chart.top + plotHeight - (value / chart.max) * plotHeight,
  }))
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${chart.top + plotHeight} L ${points[0].x} ${chart.top + plotHeight} Z`
    : ''
  const peak = points.length
    ? points.reduce((best, point) => (point.value > best.value ? point : best), points[0])
    : null
  const ticks = [0, 1, 2, 3, 4].map((step) => step * tickStep)
  const coverage =
    stats && stats.totalPapers > 0
      ? Math.round((stats.totalSummaries / stats.totalPapers) * 100)
      : 0
  const insights = buildDashboardInsights(stats, recentPapers)

  const statCards = [
    {
      label: 'Total Papers',
      value: stats ? stats.totalPapers : '—',
      trend: stats
        ? stats.papersThisWeek > 0
          ? `↑ +${stats.papersThisWeek} this week`
          : 'No new uploads this week'
        : 'Loading…',
      tone: 'purple',
      Icon: DocumentIcon,
    },
    {
      label: 'Summaries',
      value: stats ? stats.totalSummaries : '—',
      trend: stats
        ? stats.summariesThisWeek > 0
          ? `↑ +${stats.summariesThisWeek} this week`
          : 'No new summaries this week'
        : 'Loading…',
      tone: 'green',
      Icon: CheckCircleIcon,
    },
    {
      label: 'Research Gaps',
      value: stats ? stats.totalGapAnalyses : '—',
      trend: stats
        ? stats.gapsThisWeek > 0
          ? `↑ +${stats.gapsThisWeek} this week`
          : 'No analyses this week'
        : 'Loading…',
      tone: 'orange',
      Icon: ScalesIcon,
    },
  ]

  const handleDownload = async (paper) => {
    setDownloadingId(paper.id)
    setNotice('')
    try {
      await downloadPaper(paper.id)
      setNotice(`Downloaded "${paper.title}".`)
    } catch (err) {
      if (err.status !== 401) setNotice(`Could not download: ${err.message}`)
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <section className="dashboard-screen">
      <div className="dash-top">
        <div className="dash-hero">
          <div className="dash-hero-copy">
            <h1>Welcome Back, {userName}! 👋</h1>
            <p>Turn complex research into clear insights with LitLens AI.</p>
            <button className="dash-hero-btn" onClick={() => onNavigate('upload')}>
              {stats && stats.totalPapers > 0 ? 'Upload New Paper' : 'Upload Your First Paper'}{' '}
              <ArrowRightIcon />
            </button>
          </div>
          <DashboardArt />
        </div>

        {statCards.map((stat) => {
          const Icon = stat.Icon
          return (
            <article className={`dash-stat ${stat.tone}`} key={stat.label}>
              <span className="dash-stat-icon"><Icon /></span>
              <p className="dash-stat-value">{stat.value}</p>
              <p className="dash-stat-label">{stat.label}</p>
              <p className="dash-stat-trend">{stat.trend}</p>
            </article>
          )
        })}
      </div>

      {error && (
        <div className="dash-card summary-state dashboard-error" role="alert">
          <p className="summary-state-text">Could not load your dashboard: {error}</p>
          <button
            type="button"
            className="gap-find-btn"
            onClick={() => setReloadToken((value) => value + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      <div className="dash-middle">
        <section className="dash-card activity-card">
          <div className="dash-card-head">
            <h2 className="dash-card-title"><ChartBarIcon /> Your Research Activity</h2>
            <div className="range-switch">
              {['7D', '30D', '90D'].map((option) => (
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

          {!data ? (
            <p className="gap-status-text chart-empty">
              {loading ? 'Loading your activity...' : 'No activity data yet.'}
            </p>
          ) : (
            <div className="chart-wrap">
              <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="activity-chart" role="img" aria-label="Research activity chart">
                <defs>
                  <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5a4fcf" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#5a4fcf" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {ticks.map((tick) => {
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
                  <text key={`${activity.labels[index]}-${index}`} x={point.x} y={chart.height - 16} textAnchor="middle" fontSize="11" fill="#6b6f86">
                    {activity.labels[index]}
                  </text>
                ))}
              </svg>
              {peak && (
                <span
                  className="chart-tooltip"
                  style={{ left: `${(peak.x / chart.width) * 100}%` }}
                >
                  {peak.value} {peak.value === 1 ? 'Paper' : 'Papers'}
                </span>
              )}
            </div>
          )}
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
          {notice && <p className="dashboard-notice" role="status">{notice}</p>}
          {!data && (
            <p className="gap-status-text">
              {loading ? 'Loading your recent papers...' : 'No papers yet.'}
            </p>
          )}
          {data && recentPapers.length === 0 && (
            <p className="gap-status-text">No papers yet. Upload a PDF to see it here.</p>
          )}
          <div className="recent-list">
            {recentPapers.map((paper) => {
              const meta = [formatPaperDate(paper.createdAt), paper.authors || paper.year]
                .filter(Boolean)
                .join(' • ')
              return (
                <div className="recent-row" key={paper.id}>
                  <span className="pdf-badge">PDF</span>
                  <div className="recent-copy">
                    <button
                      type="button"
                      className="recent-open"
                      title={paper.title}
                      onClick={() => onOpenPaper?.(paper.id)}
                    >
                      {paper.title}
                    </button>
                    <p>{meta || 'Uploaded paper'}</p>
                  </div>
                  <span className={`status-pill ${paper.hasSummary ? 'summarized' : 'analyzed'}`}>
                    {paper.hasSummary ? 'Summarized' : 'Uploaded'}
                  </span>
                  <button
                    type="button"
                    className="download-btn"
                    aria-label={`Download ${paper.title}`}
                    title="Download original PDF"
                    disabled={downloadingId === paper.id}
                    onClick={() => handleDownload(paper)}
                  >
                    <DownloadIcon />
                  </button>
                </div>
              )
            })}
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
            <div
              className="insight-donut"
              style={{ background: `conic-gradient(var(--primary) 0 ${coverage}%, #e6e2fa ${coverage}% 100%)` }}
            >
              <div className="insight-donut-inner">
                <strong>{stats ? `${coverage}%` : '—'}</strong>
                <span>Summary Coverage</span>
              </div>
            </div>
            <div className="insight-list">
              <h3>Key Insights</h3>
              {(insights.length ? insights : ['Loading insights...']).map((insight) => (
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
  const [profileMessage, setProfileMessage] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [updatingPassword, setUpdatingPassword] = useState(false)

  const initials = getInitials(profile.name)

  const startEditing = () => {
    setDraftName(profile.name)
    setDraftEmail(profile.email)
    setProfileMessage(null)
    setEditing(true)
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    const name = draftName.trim()
    const email = draftEmail.trim()
    if (!name || !email) {
      setProfileMessage({ type: 'error', text: 'Please fill in your name and email.' })
      return
    }
    setSavingProfile(true)
    setProfileMessage(null)
    try {
      const data = await api('/api/auth/me', { method: 'PATCH', body: { name, email } })
      if (data?.user) onProfileChange(data.user)
      setEditing(false)
      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' })
    } catch (err) {
      if (err.status !== 401) setProfileMessage({ type: 'error', text: err.message })
    } finally {
      setSavingProfile(false)
    }
  }

  const updatePassword = async (event) => {
    event.preventDefault()
    setPasswordMessage(null)
    if (!currentPassword || !newPassword) {
      setPasswordMessage({ type: 'error', text: 'Please fill in both password fields.' })
      return
    }
    if (newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters.' })
      return
    }
    setUpdatingPassword(true)
    try {
      const data = await api('/api/auth/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword },
      })
      setPasswordMessage({ type: 'success', text: data?.message || 'Password updated successfully.' })
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      if (err.status !== 401) setPasswordMessage({ type: 'error', text: err.message })
    } finally {
      setUpdatingPassword(false)
    }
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
                  {profileMessage?.type === 'error' && (
                    <p className="form-message error">{profileMessage.text}</p>
                  )}
                  <div className="profile-form-actions">
                    <button type="submit" className="primary-btn" disabled={savingProfile}>
                      {savingProfile ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" className="ghost-btn" onClick={() => setEditing(false)} disabled={savingProfile}>
                      Cancel
                    </button>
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
            {profileMessage && !editing && (
              <p className={`form-message ${profileMessage.type}`}>{profileMessage.text}</p>
            )}
            <dl className="profile-facts">
              <div>
                <dt>Role</dt>
                <dd>Researcher</dd>
              </div>
              <div>
                <dt>Joined</dt>
                <dd>{formatJoinedDate(profile.createdAt)}</dd>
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
                    autoComplete="current-password"
                  />
                </label>
                <label className="field-label">
                  New Password
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                  />
                </label>
                <button type="submit" className="primary-btn" disabled={updatingPassword}>
                  {updatingPassword ? 'Updating…' : 'Update password'}
                </button>
                {passwordMessage && <p className={`form-message ${passwordMessage.type}`}>{passwordMessage.text}</p>}
              </form>
            </div>
          </section>
        </div>
    </section>
  )
}

const DEFAULT_PREFERENCES = {
  email: true,
  weekly: true,
  citations: false,
  autoSave: true,
}

const SettingsScreen = ({ profile, onPreferencesChange, onOpenProfile }) => {
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_PREFERENCES,
    ...(profile.preferences || {}),
  }))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const initials = getInitials(profile.name)

  useEffect(() => {
    if (profile.preferences) {
      setPreferences({ ...DEFAULT_PREFERENCES, ...profile.preferences })
    }
  }, [profile.preferences])

  const updatePreference = (key, value) => {
    setPreferences((current) => ({ ...current, [key]: value }))
    setMessage(null)
  }

  const savePreferences = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const data = await api('/api/auth/preferences', { method: 'PATCH', body: preferences })
      if (data?.preferences) {
        setPreferences({ ...DEFAULT_PREFERENCES, ...data.preferences })
        onPreferencesChange?.(data.preferences)
      }
      setMessage({ type: 'success', text: 'Preferences saved.' })
    } catch (err) {
      if (err.status !== 401) setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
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
          <button type="button" className="primary-btn settings-save" onClick={savePreferences} disabled={saving}>
            {saving ? 'Saving…' : 'Save preferences'}
          </button>
          {message && <p className={`form-message ${message.type}`}>{message.text}</p>}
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
              <dd>{formatJoinedDate(profile.createdAt)}</dd>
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ContactScreen = ({ onBack, profile }) => {
  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [subject, setSubject] = useState(CONTACT_SUBJECTS[0])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(null)
  const [error, setError] = useState('')

  const clearStatus = () => {
    if (sent) setSent(null)
    if (error) setError('')
  }

  const sendMessage = async (event) => {
    event.preventDefault()
    if (sending) return
    setError('')
    setSent(null)

    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanMessage = message.trim()

    if (!cleanName) {
      setError('Please enter your name.')
      return
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (cleanMessage.length < 5) {
      setError('Please write a slightly longer message (at least 5 characters).')
      return
    }

    setSending(true)
    try {
      const data = await api('/api/contact', {
        method: 'POST',
        body: {
          name: cleanName,
          email: cleanEmail,
          subject,
          message: cleanMessage,
        },
      })
      setSent(data)
      setMessage('')
    } catch (err) {
      if (err.status !== 401) {
        setError(err.message || 'Could not send your message. Please try again.')
      }
    } finally {
      setSending(false)
    }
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
        <form className="dash-card contact-form" onSubmit={sendMessage} noValidate>
          <div className="contact-row">
            <label className="field-label">
              Your Name
              <input
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  clearStatus()
                }}
                placeholder="Enter your name"
                maxLength={120}
              />
            </label>
            <label className="field-label">
              Email Address
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  clearStatus()
                }}
                placeholder="you@example.com"
                maxLength={254}
              />
            </label>
          </div>

          <label className="field-label">
            Subject
            <select
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value)
                clearStatus()
              }}
            >
              {CONTACT_SUBJECTS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className="field-label">
            Message
            <textarea
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                clearStatus()
              }}
              placeholder="Describe your issue or question..."
              rows="5"
              maxLength={5000}
            />
          </label>

          <p className="contact-attachment-note">
            Need to share a screenshot? Email it to{' '}
            <a href="mailto:support@litlens.ai">support@litlens.ai</a> with your message.
          </p>

          <button type="submit" className="primary-btn contact-submit" disabled={sending}>
            {sending ? 'Sending...' : 'Send Message'}
          </button>
          {sent && (
            <p className="form-message success" role="status">
              Thanks! Your message has been received (Ticket #{sent.ticketId}). Support will reply
              within 24 hours.
            </p>
          )}
          {error && (
            <p className="form-message error" role="alert">
              {error}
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
  const [summaryPaperId, setSummaryPaperId] = useState(null)
  const [headerQuery, setHeaderQuery] = useState('')
  const [profile, setProfile] = useState(() => {
    const stored = getStoredUser()
    return {
      id: stored?.id ?? null,
      name: stored?.name || 'Researcher',
      email: stored?.email || '',
      createdAt: stored?.createdAt || '',
      preferences: stored?.preferences || null,
    }
  })
  const sidebarInitials = getInitials(profile.name)
  const topInitial = profile.name.trim().charAt(0).toUpperCase()

  useEffect(() => {
    let cancelled = false
    if (!isLoggedIn()) {
      redirectToLogin()
      return undefined
    }

    api('/api/auth/me')
      .then((data) => {
        if (cancelled || !data?.user) return
        setProfile({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          createdAt: data.user.createdAt || '',
          preferences: data.user.preferences || null,
        })
        saveSession({ user: data.user })
      })
      .catch(() => {
        // 401 is handled by the api helper (session cleared + redirect).
      })

    return () => {
      cancelled = true
    }
  }, [])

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
    clearSession()
    window.location.href = 'login.html'
  }

  const handleOpenPaper = (paperId) => {
    setSummaryPaperId(paperId)
    handleNavSelect('summary')
  }

  const handleProfileChange = (user) => {
    const next = { ...profile, ...user }
    setProfile(next)
    saveSession({
      user: { id: next.id, name: next.name, email: next.email, createdAt: next.createdAt },
    })
  }

  const handlePreferencesChange = (preferences) => {
    const next = { ...profile, preferences }
    setProfile(next)
    saveSession({
      user: { id: next.id, name: next.name, email: next.email, createdAt: next.createdAt },
    })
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
              aria-label="Search papers and authors"
              value={headerQuery}
              onChange={(event) => setHeaderQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                const term = headerQuery.trim()
                window.location.href = term
                  ? `library.html?search=${encodeURIComponent(term)}`
                  : 'library.html'
              }}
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
            <DashboardScreen
              onNavigate={handleNavSelect}
              userName={profile.name.trim().split(/\s+/)[0]}
              onOpenPaper={handleOpenPaper}
            />
          )}
          {activeNav === 'summary' && (
            <SummaryScreen onNavigate={handleNavSelect} initialPaperId={summaryPaperId} />
          )}
          {activeNav === 'compare' && (
            <ComparePapersScreen
              onNavigate={handleNavSelect}
              onViewGap={() => handleNavSelect('gap')}
            />
          )}
          {activeNav === 'gap' && <ResearchGapScreen onNavigate={handleNavSelect} />}
          {activeNav === 'related' && (
            <RelatedPapersScreen onNavigate={handleNavSelect} onOpenPaper={handleOpenPaper} />
          )}
          {activeNav === 'citation' && <CitationNetworkScreen onNavigate={handleNavSelect} />}
          {activeNav === 'profile' && (
            <ProfileScreen profile={profile} onProfileChange={handleProfileChange} />
          )}
          {activeNav === 'settings' && (
            <SettingsScreen
              profile={profile}
              onPreferencesChange={handlePreferencesChange}
              onOpenProfile={() => handleNavSelect('profile')}
            />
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
