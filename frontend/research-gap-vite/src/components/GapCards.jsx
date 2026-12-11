import { LayoutPanelTop, SquareAsterisk, TrendingUp } from 'lucide-react'

const icons = { orange: TrendingUp, blue: SquareAsterisk, violet: LayoutPanelTop }

export default function GapCards({ gaps }) {
  return (
    <section className="ll-gaps" aria-label="Identified research gaps">
      {gaps.map((gap) => {
        const Icon = icons[gap.tone]
        return (
          <article key={gap.title} className={`ll-card ll-gap is-${gap.tone}`}>
            <div className="ll-gap-head">
              <Icon size={26} aria-hidden="true" />
              {gap.tone === 'orange' && <span className="ll-badge">{gap.label}</span>}
            </div>
            <h3>{gap.title}</h3>
            <p className="ll-gap-desc">{gap.description}</p>
            <div className="ll-gap-meta">
              {gap.tone === 'orange' ? (
                <span>{gap.level}%</span>
              ) : (
                <>
                  <span className="ll-badge">{gap.label}</span>
                  {gap.tone === 'blue' && <span>Gap</span>}
                </>
              )}
            </div>
            <div
              className="ll-bar"
              role="progressbar"
              aria-label={`${gap.description} severity`}
              aria-valuenow={gap.level}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${gap.level}%` }} />
            </div>
          </article>
        )
      })}
    </section>
  )
}
