import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { SETTING_DEFS, getSettings } from '../../services/adminAccess';
import { fetchSiteSettings, saveSiteSettings } from '../../services/adminApi';

function AdminSettings({ notify }) {
  const [values, setValues] = useState(getSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const set = (id, v) => setValues((p) => ({ ...p, [id]: v }));

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await fetchSiteSettings();
        if (active && data?.values) {
          setValues((prev) => ({ ...prev, ...data.values }));
        }
      } catch (err) {
        if (active) notify('error', err.message || 'Impossible de charger les paramètres.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const data = await saveSiteSettings(values);
      if (data?.values) setValues((prev) => ({ ...prev, ...data.values }));
      notify('success', 'Paramètres enregistrés.');
    } catch (err) {
      notify('error', err.message || "Impossible d'enregistrer les paramètres.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={handleSave}>
      <h2>Règles du site</h2>
      {loading ? (
        <p className="admin-empty">Chargement...</p>
      ) : (
        SETTING_DEFS.map((s) => (
          <div className="adm-setting" key={s.id}>
            <label htmlFor={`set-${s.id}`}>
              {s.label}
              <span className="admin-hint">{s.help}</span>
            </label>
            {s.type === 'switch' ? (
              <input
                id={`set-${s.id}`}
                type="checkbox"
                className="adm-sw"
                checked={!!values[s.id]}
                onChange={(e) => set(s.id, e.target.checked)}
              />
            ) : (
              <input
                id={`set-${s.id}`}
                type="text"
                maxLength={140}
                value={values[s.id] ?? ''}
                onChange={(e) => set(s.id, e.target.value)}
              />
            )}
          </div>
        ))
      )}
      <button
        type="submit"
        className="admin-btn admin-btn-primary admin-btn-fit"
        disabled={loading || saving}
      >
        <Save size={16} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
      </button>
    </form>
  );
}

export default AdminSettings;