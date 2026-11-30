import { useState } from 'react'
import { Pencil, Plus, Save, X } from 'lucide-react'
import { createFiliere, updateFiliere, deleteFiliere } from '../../services/adminService'
import ConfirmButton from './ConfirmButton'
import { plural } from './adminHelpers'

function AdminFilieres({ schools, exams, refresh, notify }) {
  const [form, setForm] = useState({ schoolId: '', name: '' })
  const [editingId, setEditingId] = useState(null)
  const [filterSchoolId, setFilterSchoolId] = useState('')
  const [saving, setSaving] = useState(false)

  const schoolId = form.schoolId || schools[0]?._id || ''

  const rows = schools
    .filter((s) => !filterSchoolId || s._id === filterSchoolId)
    .flatMap((s) => s.filieres.map((f) => ({ ...f, schoolName: s.name })))

  function startEdit(filiere) {
    setEditingId(filiere._id)
    setForm({ schoolId: filiere.schoolId, name: filiere.name })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm({ schoolId: '', name: '' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (saving) return
    setSaving(true)

    try {
      if (editingId) {
        await updateFiliere(editingId, { name: form.name })
        notify('success', `Filière « ${form.name.trim()} » modifiée.`)
      } else {
        await createFiliere({ schoolId, name: form.name })
        notify('success', `Filière « ${form.name.trim()} » ajoutée.`)
      }
      cancelEdit()
      await refresh()
    } catch (err) {
      notify('error', err.message || "Impossible d'enregistrer la filière.")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(filiere) {
    try {
      const impact = await deleteFiliere(filiere._id)
      if (editingId === filiere._id) cancelEdit()
      await refresh()
      notify(
        'success',
        `Filière « ${filiere.name} » supprimée (${plural(impact.exams, 'concours', 'concours')}).`
      )
    } catch (err) {
      notify('error', err.message || 'Impossible de supprimer la filière.')
    }
  }

  if (schools.length === 0) {
    return (
      <section className="admin-card">
        <h2>Filières</h2>
        <p className="admin-empty">Ajoutez d&apos;abord une école (onglet Écoles).</p>
      </section>
    )
  }

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2>{editingId ? 'Modifier la filière' : 'Ajouter une filière'}</h2>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-row-2">
            <label>
              École
              <select
                value={schoolId}
                onChange={(e) => setForm((prev) => ({ ...prev, schoolId: e.target.value }))}
                disabled={Boolean(editingId)}
              >
                {schools.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Nom de la filière
              <input
                type="text"
                placeholder="Ex: Génie informatique"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                maxLength={80}
                required
              />
            </label>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {editingId ? <Save size={16} /> : <Plus size={16} />}
              {saving ? 'Enregistrement...' : editingId ? 'Enregistrer' : 'Ajouter la filière'}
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
        <h2>Filières ({rows.length})</h2>

        <div className="admin-filter">
          <select
            aria-label="Filtrer par école"
            value={filterSchoolId}
            onChange={(e) => setFilterSchoolId(e.target.value)}
          >
            <option value="">Toutes les écoles</option>
            {schools.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {rows.length === 0 ? (
          <p className="admin-empty">Aucune filière pour le moment.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Filière</th>
                  <th>École</th>
                  <th>Concours</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((filiere) => {
                  const filiereExams = exams.filter((e) => e.filiere?._id === filiere._id)
                  const commentCount = filiereExams.reduce((sum, e) => sum + e.comments.length, 0)

                  return (
                    <tr key={filiere._id} className={editingId === filiere._id ? 'is-editing' : ''}>
                      <td>
                        <span className="admin-cell-main">{filiere.name}</span>
                      </td>
                      <td>{filiere.schoolName}</td>
                      <td>{filiereExams.length}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn-secondary admin-btn-small"
                            onClick={() => startEdit(filiere)}
                          >
                            <Pencil size={14} /> Modifier
                          </button>
                          <ConfirmButton
                            message={`Supprimera aussi ${plural(filiereExams.length, 'concours', 'concours')} et ${plural(commentCount, 'commentaire')}. Action définitive.`}
                            onConfirm={() => handleDelete(filiere)}
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminFilieres