import { useRef, useState } from 'react'
import { CloudUpload, Upload } from 'lucide-react'

export default function DropZone({ onFiles, error }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files)
  }

  return (
    <section className="up-panel" aria-label="Upload a paper">
      <div
        className={`up-drop${dragging ? ' is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <CloudUpload className="up-drop-icon" size={72} strokeWidth={1.6} aria-hidden="true" />
        <h2>Drag &amp; Drop your PDF here</h2>
        <p>Or click to browse files from your device</p>

        <button
          type="button"
          className="up-btn"
          onClick={(e) => {
            e.stopPropagation()
            inputRef.current?.click()
          }}
        >
          <Upload size={22} aria-hidden="true" />
          Upload Paper
        </button>

        <p className="up-hint">Supported format: PDF &bull; Max file size: 50MB</p>
        {error && <p className="up-error" role="alert">{error}</p>}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) onFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
    </section>
  )
}
