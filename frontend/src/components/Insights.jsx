import { Sparkles } from 'lucide-react'

export function FutureDirections({ directions }) {
  return (
    <section className="ll-card ll-directions">
      <h2 className="ll-card-title">
        <Sparkles size={22} aria-hidden="true" />
        Future Research Directions
      </h2>
      <ul>
        {directions.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
    </section>
  )
}

export function GapScore({ score }) {
  const radius = 68
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <section className="ll-card ll-score">
      <h2>Gap Score</h2>
      <div className="ll-ring" role="img" aria-label={`Overall gap score ${score} percent`}>
        <svg width="160" height="160" viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="#e1e5fa" strokeWidth="16" />
          <circle
            cx="80" cy="80" r={radius} fill="none" stroke="var(--ll-primary)" strokeWidth="16"
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          />
        </svg>
        <span className="ll-ring-value">{score}%</span>
      </div>
      <p className="ll-score-label">Overall Gap Score</p>
      <p className="ll-score-note">
        {score >= 75 ? 'Strong opportunity for novel research' : 'Moderate opportunity for novel research'}
      </p>
    </section>
  )
}
