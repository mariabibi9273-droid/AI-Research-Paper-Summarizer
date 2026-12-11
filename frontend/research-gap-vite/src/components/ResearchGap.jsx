import { useState } from 'react'
import { Bell, Search, Sparkles } from 'lucide-react'
import Sidebar from './Sidebar.jsx'
import GapCards from './GapCards.jsx'
import { FutureDirections, GapScore } from './Insights.jsx'
import { analyzeGap, initialPair, papers } from '../data/researchGapData.js'

export default function ResearchGap() {
  const [paper1, setPaper1] = useState(initialPair.paper1)
  const [paper2, setPaper2] = useState(initialPair.paper2)
  const [result, setResult] = useState(() => analyzeGap(initialPair.paper1, initialPair.paper2))
  const [loading, setLoading] = useState(false)

  function handleFind() {
    setLoading(true)
    setTimeout(() => {
      setResult(analyzeGap(paper1, paper2))
      setLoading(false)
    }, 600)
  }

  return (
    <div className="ll-app">
      <div className="ll-shell">
        <Sidebar />

        <main className="ll-main">
          <header className="ll-topbar">
            <label className="ll-search">
              <Search size={18} aria-hidden="true" />
              <input type="search" placeholder="Search papers, authors..." aria-label="Search" />
            </label>
            <button type="button" className="ll-icon-btn" aria-label="Notifications">
              <Bell size={22} />
            </button>
            <div className="ll-avatar ll-top-avatar" aria-label="Maria Bibi">M</div>
          </header>

          <div className="ll-title">
            <h1>Research Gap</h1>
            <p>Identify gaps and future research opportunities</p>
          </div>

          <section className="ll-card" aria-labelledby="select-title">
            <h2 id="select-title" className="ll-card-title">
              <Sparkles size={22} aria-hidden="true" />
              Select Papers to Analyze
            </h2>
            <div className="ll-select-row">
              <div className="ll-field">
                <label htmlFor="paper1">Paper 1</label>
                <select id="paper1" value={paper1} onChange={(e) => setPaper1(e.target.value)}>
                  {papers.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="ll-field">
                <label htmlFor="paper2">Paper 2</label>
                <select id="paper2" value={paper2} onChange={(e) => setPaper2(e.target.value)}>
                  {papers.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <button type="button" className="ll-btn" onClick={handleFind} disabled={loading}>
                <Sparkles size={18} aria-hidden="true" />
                {loading ? 'Analyzing...' : 'Find Research Gap'}
              </button>
            </div>
          </section>

          <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <GapCards gaps={result.gaps} />
            <div className="ll-bottom">
              <FutureDirections directions={result.directions} />
              <GapScore score={result.score} />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
