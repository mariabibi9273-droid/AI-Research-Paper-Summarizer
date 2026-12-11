import { useEffect, useState } from 'react'
import { Bell, Search } from 'lucide-react'
import Sidebar from './Sidebar.jsx'
import DropZone from './DropZone.jsx'
import UploadList from './UploadList.jsx'

const MAX_SIZE = 50 * 1024 * 1024

const initialUploads = [
  { id: 'demo-1', name: 'AI_in_Healthcare.pdf', size: 2.4 * 1024 * 1024, progress: 75 },
  { id: 'demo-2', name: 'ML_Survey.pdf', size: 1.8 * 1024 * 1024, progress: 45 },
  { id: 'demo-3', name: 'Research_Gap.pdf', size: 3.1 * 1024 * 1024, progress: 100 },
]

export default function UploadPaper() {
  const [uploads, setUploads] = useState(initialUploads)
  const [error, setError] = useState('')

  const hasActiveUploads = uploads.some((u) => u.progress < 100)

  useEffect(() => {
    if (!hasActiveUploads) return
    const timer = setInterval(() => {
      setUploads((list) =>
        list.map((u) =>
          u.progress < 100 ? { ...u, progress: Math.min(100, u.progress + Math.ceil(Math.random() * 6)) } : u,
        ),
      )
    }, 400)
    return () => clearInterval(timer)
  }, [hasActiveUploads])

  function handleFiles(fileList) {
    const files = Array.from(fileList)
    const rejected = files.filter(
      (f) => !(f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) || f.size > MAX_SIZE,
    )
    const accepted = files.filter((f) => !rejected.includes(f))

    setError(rejected.length ? `${rejected.length} file(s) skipped. Only PDF files up to 50MB are allowed.` : '')
    if (!accepted.length) return

    setUploads((list) => [
      ...accepted.map((f) => ({ id: `${f.name}-${f.lastModified}-${Math.random()}`, name: f.name, size: f.size, progress: 0 })),
      ...list,
    ])
  }

  function removeUpload(id) {
    setUploads((list) => list.filter((u) => u.id !== id))
  }

  return (
    <div className="ll-app">
      <div className="ll-shell">
        <Sidebar active="Upload Paper" />

        <main className="ll-main">
          <header className="ll-topbar">
            <label className="ll-search">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Search papers</span>
              <input type="search" placeholder="Search papers, authors..." />
            </label>
            <button type="button" className="ll-icon-btn" aria-label="Notifications">
              <Bell size={22} />
            </button>
            <div className="ll-avatar ll-top-avatar" aria-label="Romaisa">R</div>
          </header>

          <div className="ll-title">
            <h1>Upload Paper</h1>
            <p>Upload research papers to analyze, summarize, and compare</p>
          </div>

          <DropZone onFiles={handleFiles} error={error} />
          <UploadList uploads={uploads} onRemove={removeUpload} />
        </main>
      </div>
    </div>
  )
}
