import { ExternalLink } from 'lucide-react'
import '../css/PdfViewer.css'

function PdfViewer({ url, title }) {
  if (!url) {
    return <p className="pdf-viewer-empty">Aucun fichier disponible pour ce concours.</p>
  }

  return (
    <div className="pdf-viewer">
      <iframe
        className="pdf-viewer-frame"
        src={`${url}#view=FitH`}
        title={title}
        loading="lazy"
      />
      <p className="pdf-viewer-fallback">
        Le PDF ne s'affiche pas (surtout sur mobile) ?{' '}
        <a href={url} target="_blank" rel="noopener noreferrer">
          Ouvrir dans un nouvel onglet <ExternalLink size={14} />
        </a>
      </p>
    </div>
  )
}

export default PdfViewer