import { ExternalLink, FileText, GraduationCap, History, LayoutDashboard, LogOut, MessageSquare, School, Settings, Users } from 'lucide-react'
import { can, ROLE_META } from '../../services/adminAccess'

// To add a page: add a line here, a component in AdminPage's VIEWS, and (optionally) a permission.
export const SECTIONS = [
  { id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard, group: '', perm: null, sub: "Ce qui se passe sur la plateforme aujourd'hui." },
  { id: 'schools', label: 'Écoles', icon: School, group: 'Contenu', perm: 'schools.manage', count: 'schools', sub: 'Ajoutez et modifiez les écoles qui organisent des concours.' },
  { id: 'filieres', label: 'Filières', icon: GraduationCap, group: 'Contenu', perm: 'filieres.manage', count: 'filieres', sub: 'Les filières proposées par chaque école.' },
  { id: 'exams', label: 'Concours', icon: FileText, group: 'Contenu', perm: 'exams.manage', count: 'exams', sub: 'Sujets PDF, liens cloud et quiz.' },
  { id: 'comments', label: 'Commentaires', icon: MessageSquare, group: 'Contenu', perm: 'comments.moderate', count: 'comments', sub: 'Gardez les discussions utiles et respectueuses.' },
  { id: 'team', label: 'Équipe et accès', icon: Users, group: 'Organisation', perm: 'team.manage', sub: 'Qui peut se connecter, et ce que chaque rôle a le droit de faire.' },
  { id: 'activity', label: 'Journal', icon: History, group: 'Organisation', perm: 'activity.view', sub: 'Qui a changé quoi, et quand.' },
  { id: 'settings', label: 'Paramètres', icon: Settings, group: 'Organisation', perm: 'settings.edit', sub: 'Règles qui s’appliquent à tout le site.' },
]

function AdminSidebar({ admin, active, counts, onGo, onLogout }) {
  const visible = SECTIONS.filter((s) => !s.perm || can(admin, s.perm))
  const groups = [...new Set(visible.map((s) => s.group))]

  return (
    <aside className="adm-side">
      <div className="adm-brand">
        <span className="adm-logo">C</span>
        <div>
          CES·MA
          <small>Espace admin</small>
        </div>
      </div>

      <nav className="adm-nav" aria-label="Navigation admin">
        {groups.map((group) => (
          <div key={group || 'top'}>
            {group && <p className="adm-group">{group}</p>}
            {visible
              .filter((s) => s.group === group)
              .map(({ id, label, icon: Icon, count }) => (
                <button key={id} type="button" className={`adm-link ${active === id ? 'on' : ''}`} onClick={() => onGo(id)} aria-current={active === id ? 'page' : undefined}>
                  <Icon size={18} />
                  {label}
                  {count && <span className="adm-count">{counts[count]}</span>}
                </button>
              ))}
          </div>
        ))}
      </nav>

      <div className="adm-me">
        <span className="adm-avatar">{(admin.name || 'A').slice(0, 1)}</span>
        <div>
          {admin.name}
          <small>{ROLE_META[admin.access]?.label || 'Admin'}</small>
        </div>
      </div>
      <div className="adm-me-actions">
        <a href="/" target="_blank" rel="noreferrer">
          <ExternalLink size={15} /> Voir le site
        </a>
        <button type="button" onClick={onLogout}>
          <LogOut size={15} /> Déconnexion
        </button>
      </div>
    </aside>
  )
}

export default AdminSidebar