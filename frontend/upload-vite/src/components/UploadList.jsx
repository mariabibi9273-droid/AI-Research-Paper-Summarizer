import { CircleCheck, CloudUpload, X } from 'lucide-react'

function formatSize(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UploadList({ uploads, onRemove }) {
  return (
    <section className="up-uploads" aria-labelledby="uploads-title">
      <div className="up-uploads-head">
        <h2 id="uploads-title">Uploads</h2>
        <span className="up-count">
          {uploads.length} {uploads.length === 1 ? 'file' : 'files'}
        </span>
      </div>

      {uploads.length === 0 ? (
        <p className="up-empty">No uploads yet. Add a PDF above to get started.</p>
      ) : (
        <ul className="up-list">
          {uploads.map((u) => {
            const done = u.progress >= 100
            return (
              <li key={u.id} className={`up-item${done ? ' is-done' : ''}`}>
                <div className="up-file-icon" aria-hidden="true">
                  <CloudUpload size={30} />
                  {done && <CircleCheck className="up-check" size={20} />}
                </div>

                <div className="up-file-info">
                  <div className="up-file-name">{u.name}</div>
                  <div className="up-file-meta">
                    {formatSize(u.size)} &bull; {done ? 'Upload complete' : 'Uploading...'}
                  </div>
                </div>

                <div className="up-progress">
                  <div className="up-percent">
                    {done && <CircleCheck size={20} aria-hidden="true" />}
                    {u.progress}%
                  </div>
                  <div
                    className="up-bar"
                    role="progressbar"
                    aria-label={`${u.name} upload progress`}
                    aria-valuenow={u.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ width: `${u.progress}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  className="up-remove"
                  aria-label={`Remove ${u.name}`}
                  onClick={() => onRemove(u.id)}
                >
                  <X size={18} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
