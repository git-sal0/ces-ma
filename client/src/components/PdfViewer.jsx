import { useState } from 'react'
import { ExternalLink, ZoomIn, ZoomOut } from 'lucide-react'
import '../css/PdfViewer.css'

function PdfViewer({ url, title }) {
  const [zoomed, setZoomed] = useState(false)

  if (!url) {
    return <p className="pdf-viewer-empty">Aucun fichier disponible pour ce concours.</p>
  }

  return (
    <div className="pdf-viewer">
      <div className="pdf-viewer-toolbar">
        <button
          type="button"
          className="pdf-viewer-zoom-btn"
          onClick={() => setZoomed((z) => !z)}
        >
          {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
          {zoomed ? 'Réduire' : 'Agrandir'}
        </button>

        <a
          className="pdf-viewer-fallback"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ouvrir <ExternalLink size={13} />
        </a>
      </div>

      <iframe
        className={`pdf-viewer-frame ${zoomed ? 'is-zoomed' : ''}`}
        src={`${url}#view=FitH`}
        title={title}
        loading="lazy"
      />
    </div>
  )
}

export default PdfViewer