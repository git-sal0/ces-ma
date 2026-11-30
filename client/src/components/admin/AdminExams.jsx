import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, FileText, Pencil, Plus, Save, X } from 'lucide-react'
import {
  createExam,
  updateExam,
  deleteExam,
  MAX_PDF_MB,
  MAX_PDF_SIZE,
} from '../../services/adminService'
import ConfirmButton from './ConfirmButton'
import { plural } from './adminHelpers'

const MAX_LINKS = 5

function makeEmptyForm() {
  return {
    title: '',
    schoolId: '',
    filiereId: '',
    year: String(new Date().getFullYear()),
    description: '',
    fileUrl: '',
    cloudLinks: [{ label: '', url: '' }],
  }
}

function AdminExams({ schools, exams, refresh, notify }) {
  const [form, setForm] = useState(makeEmptyForm)
  const [file, setFile] = useState(null)
  const [fileKey, setFileKey] = useState(0) // changing it resets the file input
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const schoolId = form.schoolId || schools[0]?._id || ''
  const filieres = schools.find((s) => s._id === schoolId)?.filieres || []
  const filiereId = filieres.some((f) => f._id === form.filiereId) ? form.filiereId : ''
  const editingExam = exams.find((e) => e._id === editingId) || null
  const keptBlobUrl = editingExam?.fileUrl?.startsWith('blob:') ? editingExam.fileUrl : ''

  const query = search.trim().toLowerCase()
  const visibleExams = exams.filter(
    (e) =>
      !query ||
      [e.title, e.school?.name, e.filiere?.name, String(e.year)].some((value) =>
        value?.toLowerCase().includes(query)
      )
  )

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  function setLink(index, field, value) {
    setForm((prev) => ({
      ...prev,
      cloudLinks: prev.cloudLinks.map((link, i) => (i === index ? { ...link, [field]: value } : link)),
    }))
  }

  function addLink() {
    setForm((prev) =>
      prev.cloudLinks.length >= MAX_LINKS
        ? prev
        : { ...prev, cloudLinks: [...prev.cloudLinks, { label: '', url: '' }] }
    )
  }

  function removeLink(index) {
    setForm((prev) => ({ ...prev, cloudLinks: prev.cloudLinks.filter((_, i) => i !== index) }))
  }

  function handleFile(e) {
    const chosen = e.target.files?.[0]
    if (!chosen) {
      setFile(null)
      return
    }
    if (chosen.type !== 'application/pdf') {
      notify('error', 'Le fichier doit être un PDF.')
      e.target.value = ''
      setFile(null)
      return
    }
    if (chosen.size > MAX_PDF_SIZE) {
      notify('error', `Le PDF dépasse ${MAX_PDF_MB} Mo.`)
      e.target.value = ''
      setFile(null)
      return
    }
    setFile(chosen)
  }

  function startEdit(exam) {
    setEditingId(exam._id)
    setForm({
      title: exam.title,
      schoolId: exam.school?._id || '',
      filiereId: exam.filiere?._id || '',
      year: String(exam.year),
      description: exam.description || '',
      fileUrl: exam.fileUrl?.startsWith('blob:') ? '' : exam.fileUrl || '',
      cloudLinks: exam.cloudLinks?.length
        ? exam.cloudLinks.map((link) => ({ ...link }))
        : [{ label: '', url: '' }],
    })
    setFile(null)
    setFileKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(makeEmptyForm())
    setFile(null)
    setFileKey((k) => k + 1)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (saving) return
    setSaving(true)

    // This object is what the real API will receive (the file goes as multipart).
    const payload = {
      title: form.title,
      year: form.year,
      filiereId,
      description: form.description,
      fileUrl: form.fileUrl || keptBlobUrl,
      file,
      cloudLinks: form.cloudLinks,
    }

    try {
      if (editingId) {
        await updateExam(editingId, payload)
        notify('success', `Concours « ${form.title.trim()} » modifié.`)
      } else {
        await createExam(payload)
        notify('success', `Concours « ${form.title.trim()} » ajouté.`)
      }
      cancelEdit()
      await refresh()
    } catch (err) {
      notify('error', err.message || "Impossible d'enregistrer le concours.")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(exam) {
    try {
      const impact = await deleteExam(exam._id)
      if (editingId === exam._id) cancelEdit()
      await refresh()
      notify(
        'success',
        `Concours « ${exam.title} » supprimé (${plural(impact.comments, 'commentaire')}).`
      )
    } catch (err) {
      notify('error', err.message || 'Impossible de supprimer le concours.')
    }
  }

  const hasFilieres = schools.some((s) => s.filieres.length > 0)

  if (!hasFilieres) {
    return (
      <section className="admin-card">
        <h2>Concours</h2>
        <p className="admin-empty">
          Ajoutez d&apos;abord une école et une filière (onglets Écoles et Filières).
        </p>
      </section>
    )
  }

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2>{editingId ? 'Modifier le concours' : 'Ajouter un concours'}</h2>
        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            Titre du concours
            <input
              type="text"
              placeholder="Ex: Concours ENCG Agadir 2025 - Management"
              value={form.title}
              onChange={setField('title')}
              maxLength={150}
              required
            />
          </label>

          <div className="admin-row-2">
            <label>
              École
              <select
                value={schoolId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, schoolId: e.target.value, filiereId: '' }))
                }
              >
                {schools.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Filière
              <select value={filiereId} onChange={setField('filiereId')} required>
                <option value="">Choisir une filière</option>
                {filieres.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Année
            <input
              type="number"
              min="1990"
              max={new Date().getFullYear() + 1}
              value={form.year}
              onChange={setField('year')}
              required
            />
          </label>

          <label>
            Fichier PDF (max {MAX_PDF_MB} Mo)
            <input key={fileKey} type="file" accept="application/pdf" onChange={handleFile} />
            <span className="admin-hint">
              {editingExam?.fileName
                ? `Fichier actuel : ${editingExam.fileName}. Laissez vide pour le conserver.`
                : 'Version test : le fichier choisi disparaît au rechargement de la page.'}
            </span>
          </label>

          <label>
            ou URL du PDF
            <input
              type="text"
              placeholder="/sample/exam-sample.pdf ou https://..."
              value={form.fileUrl}
              onChange={setField('fileUrl')}
            />
          </label>

          <div className="admin-links-editor">
            <span className="admin-label-text">Liens cloud (optionnels)</span>
            {form.cloudLinks.map((link, index) => (
              <div className="admin-link-row" key={index}>
                <input
                  type="text"
                  aria-label={`Nom du lien ${index + 1}`}
                  placeholder="Correction Drive"
                  value={link.label}
                  onChange={(e) => setLink(index, 'label', e.target.value)}
                />
                <input
                  type="url"
                  aria-label={`URL du lien ${index + 1}`}
                  placeholder="https://drive.google.com/..."
                  value={link.url}
                  onChange={(e) => setLink(index, 'url', e.target.value)}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary admin-btn-small"
                  aria-label={`Retirer le lien ${index + 1}`}
                  onClick={() => removeLink(index)}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {form.cloudLinks.length < MAX_LINKS && (
              <button
                type="button"
                className="admin-btn admin-btn-secondary admin-btn-small admin-btn-fit"
                onClick={addLink}
              >
                <Plus size={14} /> Ajouter un lien
              </button>
            )}
          </div>

          <label>
            Description (optionnelle)
            <textarea
              rows={3}
              placeholder="Durée, matières, remarques..."
              value={form.description}
              onChange={setField('description')}
              maxLength={1000}
            />
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {editingId ? <Save size={16} /> : <Plus size={16} />}
              {saving ? 'Enregistrement...' : editingId ? 'Enregistrer' : 'Publier le concours'}
            </button>
            {editingId && (
              <button type="button" className="admin-btn admin-btn-secondary" onClick={cancelEdit}>
                <X size={16} /> Annuler
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-card">
        <h2>Concours ({visibleExams.length})</h2>

        <div className="admin-filter">
          <input
            type="search"
            aria-label="Rechercher un concours"
            placeholder="Rechercher (titre, école, filière, année)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {visibleExams.length === 0 ? (
          <p className="admin-empty">Aucun concours trouvé.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Concours</th>
                  <th>École / Filière</th>
                  <th>Année</th>
                  <th>Fichier</th>
                  <th>Commentaires</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleExams.map((exam) => (
                  <tr key={exam._id} className={editingId === exam._id ? 'is-editing' : ''}>
                    <td>
                      <span className="admin-cell-main">{exam.title}</span>
                    </td>
                    <td>
                      {exam.school?.name || '-'}
                      <span className="admin-cell-sub">{exam.filiere?.name || 'Sans filière'}</span>
                    </td>
                    <td>{exam.year}</td>
                    <td>
                      {exam.fileUrl ? (
                        <span className="admin-badge">
                          <FileText size={13} /> PDF
                        </span>
                      ) : (
                        '-'
                      )}
                      {exam.cloudLinks.length > 0 && (
                        <span className="admin-cell-sub">{plural(exam.cloudLinks.length, 'lien cloud', 'liens cloud')}</span>
                      )}
                    </td>
                    <td>{exam.comments.length}</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn-secondary admin-btn-small"
                          onClick={() => startEdit(exam)}
                        >
                          <Pencil size={14} /> Modifier
                        </button>
                        <Link
                          to={`/exams/${exam._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-btn admin-btn-secondary admin-btn-small"
                        >
                          <Eye size={14} /> Voir
                        </Link>
                        <ConfirmButton
                          message={`Supprimera aussi ${plural(exam.comments.length, 'commentaire')}. Action définitive.`}
                          onConfirm={() => handleDelete(exam)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminExams
