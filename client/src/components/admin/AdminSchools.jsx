import { useState } from 'react'
import { Pencil, Plus, Save, X } from 'lucide-react'
import {
  createSchool,
  updateSchool,
  deleteSchool,
  SCHOOL_TYPES,
} from '../../services/adminService'
import ConfirmButton from './ConfirmButton'
import { plural } from './adminHelpers'

const emptyForm = { name: '', type: SCHOOL_TYPES[0], city: '', description: '' }

function AdminSchools({ schools, exams, refresh, notify }) {
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  const typeOptions = SCHOOL_TYPES.includes(form.type) ? SCHOOL_TYPES : [form.type, ...SCHOOL_TYPES]

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  function startEdit(school) {
    setEditingId(school._id)
    setForm({
      name: school.name,
      type: school.type || SCHOOL_TYPES[0],
      city: school.city || '',
      description: school.description || '',
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (saving) return
    setSaving(true)

    try {
      if (editingId) {
        await updateSchool(editingId, form)
        notify('success', `École « ${form.name.trim()} » modifiée.`)
      } else {
        await createSchool(form)
        notify('success', `École « ${form.name.trim()} » ajoutée.`)
      }
      cancelEdit()
      await refresh()
    } catch (err) {
      notify('error', err.message || "Impossible d'enregistrer l'école.")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(school) {
    try {
      const impact = await deleteSchool(school._id)
      if (editingId === school._id) cancelEdit()
      await refresh()
      notify(
        'success',
        `École « ${school.name} » supprimée (${plural(impact.filieres, 'filière')}, ${plural(impact.exams, 'concours', 'concours')}).`
      )
    } catch (err) {
      notify('error', err.message || "Impossible de supprimer l'école.")
    }
  }

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2>{editingId ? "Modifier l'école" : 'Ajouter une école'}</h2>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-row-2">
            <label>
              Nom de l&apos;école
              <input
                type="text"
                placeholder="Ex: ENCG Agadir"
                value={form.name}
                onChange={setField('name')}
                maxLength={100}
                required
              />
            </label>
            <label>
              Type
              <select value={form.type} onChange={setField('type')}>
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Ville
            <input
              type="text"
              placeholder="Ex: Agadir"
              value={form.city}
              onChange={setField('city')}
              maxLength={60}
              required
            />
          </label>

          <label>
            Description (optionnelle)
            <textarea
              rows={3}
              placeholder="Présentation courte de l'école..."
              value={form.description}
              onChange={setField('description')}
              maxLength={500}
            />
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {editingId ? <Save size={16} /> : <Plus size={16} />}
              {saving ? 'Enregistrement...' : editingId ? 'Enregistrer' : "Ajouter l'école"}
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
        <h2>Écoles ({schools.length})</h2>

        {schools.length === 0 ? (
          <p className="admin-empty">Aucune école pour le moment.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>École</th>
                  <th>Type</th>
                  <th>Ville</th>
                  <th>Filières</th>
                  <th>Concours</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {schools.map((school) => {
                  const examCount = exams.filter((e) => e.school?._id === school._id).length
                  const commentCount = exams
                    .filter((e) => e.school?._id === school._id)
                    .reduce((sum, e) => sum + e.comments.length, 0)

                  return (
                    <tr key={school._id} className={editingId === school._id ? 'is-editing' : ''}>
                      <td>
                        <span className="admin-cell-main">{school.name}</span>
                        <span className="admin-cell-sub">/schools/{school.slug}</span>
                      </td>
                      <td>{school.type || '-'}</td>
                      <td>{school.city || '-'}</td>
                      <td>{school.filieres.length}</td>
                      <td>{examCount}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn-secondary admin-btn-small"
                            onClick={() => startEdit(school)}
                          >
                            <Pencil size={14} /> Modifier
                          </button>
                          <ConfirmButton
                            message={`Supprimera aussi ${plural(school.filieres.length, 'filière')}, ${plural(examCount, 'concours', 'concours')} et ${plural(commentCount, 'commentaire')}. Action définitive.`}
                            onConfirm={() => handleDelete(school)}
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

export default AdminSchools