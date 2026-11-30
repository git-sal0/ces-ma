import { useState } from 'react'
import { Save } from 'lucide-react'
import { SETTING_DEFS, getSettings, saveSettings } from '../../services/adminAccess'

function AdminSettings({ notify }) {
  const [values, setValues] = useState(getSettings)
  const set = (id, v) => setValues((p) => ({ ...p, [id]: v }))

  function handleSave(e) {
    e.preventDefault()
    saveSettings(values)
    notify('success', 'Paramètres enregistrés.')
  }

  return (
    <form className="admin-card" onSubmit={handleSave}>
      <h2>Règles du site</h2>
      {SETTING_DEFS.map((s) => (
        <div className="adm-setting" key={s.id}>
          <label htmlFor={`set-${s.id}`}>
            {s.label}
            <span className="admin-hint">{s.help}</span>
          </label>
          {s.type === 'switch' ? (
            <input id={`set-${s.id}`} type="checkbox" className="adm-sw" checked={!!values[s.id]} onChange={(e) => set(s.id, e.target.checked)} />
          ) : (
            <input id={`set-${s.id}`} type="text" maxLength={140} value={values[s.id]} onChange={(e) => set(s.id, e.target.value)} />
          )}
        </div>
      ))}
      <button type="submit" className="admin-btn admin-btn-primary admin-btn-fit"><Save size={16} /> Enregistrer</button>
    </form>
  )
}

export default AdminSettings