import { useEffect, useState } from 'react';
import { can } from '../../services/adminAccess';
import { clearActivityLog, fetchActivity } from '../../services/adminApi';
import ConfirmButton from './ConfirmButton';

const fmt = (iso) =>
  new Date(iso).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

function AdminActivity({ admin, notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  async function load() {
    setLoading(true);
    try {
      const data = await fetchActivity();
      setItems(data.items || []);
    } catch (err) {
      notify('error', err.message || 'Impossible de charger le journal.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const entries = items.filter((a) =>
    `${a.text || ''} ${a.who || ''}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <section className="admin-card">
      <div className="adm-card-head">
        <h2>Historique ({entries.length})</h2>
        <div className="admin-filter">
          <input
            type="search"
            placeholder="Rechercher une action ou une personne"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {can(admin, 'team.manage') && (
            <ConfirmButton
              label="Vider"
              message="Le journal sera effacé définitivement."
              onConfirm={async () => {
                try {
                  await clearActivityLog();
                  notify('success', 'Journal vidé.');
                  await load();
                } catch (err) {
                  notify('error', err.message || 'Impossible de vider le journal.');
                }
              }}
            />
          )}
        </div>
      </div>

      {loading ? (
        <p className="admin-empty">Chargement...</p>
      ) : entries.length === 0 ? (
        <p className="admin-empty">
          Aucune action enregistrée. Ajoutez ou modifiez du contenu et elle apparaîtra ici.
        </p>
      ) : (
        <ul className="adm-timeline">
          {entries.map((a) => (
            <li key={a._id || a.id}>
              <span className="admin-cell-main">{a.text}</span>
              <span className="admin-cell-sub">
                {a.who} · {fmt(a.at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AdminActivity;