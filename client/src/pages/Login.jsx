import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, Eye, EyeOff,
  GraduationCap, Lock, Mail, ShieldCheck, Sparkles, User,
} from 'lucide-react'
import loginImage from '../assets/login.png'

/* ---------- Utilitaires ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const USERS_KEY = 'ces_demo_users'
const SESSION_KEY = 'ces_demo_session'

const getUsers = () => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') }
  catch { return [] }
}
const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users))
const sameEmail = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

const validateEmail = (email) => {
  if (!email.trim()) return 'L’adresse e-mail est obligatoire.'
  if (!EMAIL_RE.test(email.trim())) return 'Veuillez saisir une adresse e-mail valide.'
  return ''
}

const passwordScore = (pwd) => {
  let score = 0
  if (pwd.length >= 8) score++
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++
  if (/\d/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score++
  return score // 0..3
}
const STRENGTH_LABELS = ['', 'Faible', 'Moyen', 'Fort']

const BENEFITS = [
  { icon: ShieldCheck, text: 'Compte sécurisé et protégé' },
  { icon: Sparkles, text: 'Une expérience simple et organisée' },
  { icon: Check, text: 'Tout au même endroit' },
]

/* ---------- Styles ---------- */
const styles = `
.auth {
  --primary: #1d4ed8;
  --primary-dark: #1e40af;
  --primary-soft: #eff4ff;
  --ink: #0f172a;
  --muted: #64748b;
  --line: #e2e8f0;
  --bg: #ffffff;
  --danger: #dc2626;
  --radius: 12px;

  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  background: var(--bg);
  color: var(--ink);
  font-family: Inter, system-ui, -apple-system, 'Segoe UI', sans-serif;
}
.auth *, .auth *::before, .auth *::after { box-sizing: border-box; }

/* Hero (gauche) */
.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding: 40px 48px;
  color: #fff;
  overflow: hidden;
  position: sticky;
  top: 0;
  height: 100vh;
  align-self: start;
  background:
    linear-gradient(180deg, rgba(8, 20, 60, .35) 0%, rgba(8, 20, 60, 0) 25%, rgba(8, 20, 60, 0) 45%, rgba(8, 20, 60, .88) 100%),
    url(${loginImage}) center / 100% 100% no-repeat;
  background-color: #10264d;
}
.hero > * { position: relative; z-index: 1; }

.brand { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 800; letter-spacing: -.5px; }
.brand-icon {
  width: 42px; height: 42px; display: grid; place-items: center;
  border-radius: 12px;
  background: rgba(255, 255, 255, .15);
  border: 1px solid rgba(255, 255, 255, .3);
  backdrop-filter: blur(6px);
}

.hero-body { max-width: 460px; margin-top: auto; }
.pill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 7px 14px; border-radius: 999px;
  font-size: 11.5px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase;
  background: rgba(255, 255, 255, .14);
  border: 1px solid rgba(255, 255, 255, .25);
}
.hero h2 {
  margin: 20px 0 14px;
  font-size: clamp(32px, 3.4vw, 48px);
  line-height: 1.08; letter-spacing: -1.8px; font-weight: 800;
}
.hero h2 span { color: #93c5fd; }
.hero p { margin: 0; color: rgba(255, 255, 255, .82); font-size: 15.5px; line-height: 1.75; }

.benefits { display: flex; flex-wrap: wrap; gap: 10px 22px; margin-top: 30px; }
.benefit { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: rgba(255, 255, 255, .92); }
.benefit svg { color: #93c5fd; flex-shrink: 0; }

/* Panneau (droite) */
.panel { display: flex; align-items: center; justify-content: center; padding: 40px 32px; }
.panel-inner { width: 100%; max-width: 410px; animation: rise .45s ease both; }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

.tabs {
  display: grid; grid-template-columns: 1fr 1fr;
  padding: 4px; margin-bottom: 34px;
  border-radius: var(--radius); background: #f1f5f9;
}
.tab {
  padding: 11px; border: 0; border-radius: 9px; background: transparent;
  color: var(--muted); font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer;
  transition: .2s;
}
.tab.active { background: #fff; color: var(--primary); box-shadow: 0 1px 4px rgba(15, 23, 42, .1); }

.title { margin: 0 0 8px; font-size: 30px; font-weight: 800; letter-spacing: -1px; }
.subtitle { margin: 0 0 28px; color: var(--muted); font-size: 14.5px; line-height: 1.6; }

.form { display: flex; flex-direction: column; gap: 18px; }

/* Champ */
.field label { display: block; margin-bottom: 7px; font-size: 13px; font-weight: 700; color: #334155; }
.input-wrap { position: relative; display: flex; align-items: center; }
.input-icon { position: absolute; left: 15px; color: #94a3b8; pointer-events: none; transition: .2s; }
.input {
  width: 100%; height: 50px; padding: 0 46px;
  border: 1.5px solid var(--line); border-radius: var(--radius);
  background: #fff; color: var(--ink);
  font-family: inherit; font-size: 14.5px; font-weight: 500; outline: none; transition: .2s;
}
.input::placeholder { color: #a3aebf; }
.input:hover { border-color: #cbd5e1; }
.input:focus { border-color: var(--primary); box-shadow: 0 0 0 4px rgba(29, 78, 216, .12); }
.input-wrap:focus-within .input-icon { color: var(--primary); }
.input.invalid { border-color: var(--danger); }
.input.invalid:focus { box-shadow: 0 0 0 4px rgba(220, 38, 38, .12); }

.eye {
  position: absolute; right: 8px; width: 36px; height: 36px;
  display: grid; place-items: center; border: 0; border-radius: 9px;
  background: transparent; color: #94a3b8; cursor: pointer; transition: .2s;
}
.eye:hover { color: var(--primary); background: var(--primary-soft); }

.error { display: flex; align-items: center; gap: 5px; margin: 7px 0 0; color: var(--danger); font-size: 12.5px; }

/* Force du mot de passe */
.strength { display: flex; align-items: center; gap: 6px; margin-top: 9px; }
.strength-bar { flex: 1; height: 4px; border-radius: 4px; background: var(--line); transition: .25s; }
.strength-bar.on-1 { background: #ef4444; }
.strength-bar.on-2 { background: #f59e0b; }
.strength-bar.on-3 { background: #22c55e; }
.strength-label { min-width: 62px; text-align: right; font-size: 12px; font-weight: 700; color: var(--muted); }

/* Options / liens */
.options { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.remember { display: flex; align-items: center; gap: 8px; color: #475569; font-size: 13.5px; cursor: pointer; }
.remember input { width: 16px; height: 16px; accent-color: var(--primary); }
.link {
  padding: 0; border: 0; background: none; color: var(--primary);
  font-family: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer;
}
.link:hover { text-decoration: underline; }

/* Message / boutons */
.message {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 12px 14px; border-radius: 10px;
  background: #fef2f2; color: #b91c1c; font-size: 13.5px; line-height: 1.5;
}
.message svg { flex-shrink: 0; margin-top: 2px; }
.message.success { background: #f0fdf4; color: #15803d; }

.submit {
  height: 52px; display: flex; align-items: center; justify-content: center; gap: 10px;
  margin-top: 4px; border: 0; border-radius: var(--radius);
  background: var(--primary); color: #fff;
  font-family: inherit; font-size: 15px; font-weight: 700; cursor: pointer;
  box-shadow: 0 8px 20px rgba(29, 78, 216, .25); transition: .2s;
}
.submit:hover:not(:disabled) { background: var(--primary-dark); transform: translateY(-2px); box-shadow: 0 12px 26px rgba(29, 78, 216, .3); }
.submit:disabled { opacity: .7; cursor: wait; }

.spinner {
  width: 18px; height: 18px; border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, .4); border-top-color: #fff;
  animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.switch { margin: 26px 0 0; text-align: center; color: var(--muted); font-size: 14px; }
.back {
  display: inline-flex; align-items: center; gap: 7px; margin-top: 24px; padding: 0;
  border: 0; background: none; color: var(--muted);
  font-family: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer;
}
.back:hover { color: var(--primary); }

.secure {
  display: flex; align-items: center; justify-content: center; gap: 7px;
  margin-top: 34px; color: #94a3b8; font-size: 12px;
}

/* Responsive */
@media (max-width: 960px) {
  .auth { grid-template-columns: 1fr; }
  .hero { position: relative; height: auto; min-height: 300px; padding: 28px; }
  .hero h2 { font-size: 30px; margin: 16px 0 10px; }
  .hero p, .benefits { display: none; }
  .panel { padding: 32px 20px 44px; }
}
@media (max-width: 480px) {
  .hero { min-height: 220px; padding: 22px; }
  .hero-body .pill { display: none; }
  .title { font-size: 26px; }
}
@media (prefers-reduced-motion: reduce) {
  .auth *, .auth *::before, .auth *::after { animation: none !important; transition: none !important; }
}
`

/* ---------- Petits composants ---------- */
function Field({ label, icon: Icon, error, showPassword, togglePassword, children, ...props }) {
  return (
    <div className="field">
      <label htmlFor={props.id}>{label}</label>
      <div className="input-wrap">
        <Icon className="input-icon" size={18} />
        <input
          {...props}
          className={`input ${error ? 'invalid' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${props.id}-error` : undefined}
        />
        {togglePassword && (
          <button
            type="button"
            className="eye"
            onClick={togglePassword}
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {children}
      {error && (
        <p className="error" id={`${props.id}-error`}>
          <AlertCircle size={14} /> {error}
        </p>
      )}
    </div>
  )
}

function StrengthMeter({ password }) {
  if (!password) return null
  const score = passwordScore(password)
  return (
    <div className="strength" aria-live="polite">
      {[1, 2, 3].map((n) => (
        <span key={n} className={`strength-bar ${score >= n ? `on-${score}` : ''}`} />
      ))}
      <span className="strength-label">{STRENGTH_LABELS[score] || 'Trop court'}</span>
    </div>
  )
}

function Message({ text, success }) {
  if (!text) return null
  const Icon = success ? CheckCircle2 : AlertCircle
  return (
    <div className={`message ${success ? 'success' : ''}`} role={success ? 'status' : 'alert'}>
      <Icon size={17} /> <span>{text}</span>
    </div>
  )
}

function SubmitButton({ loading, children }) {
  return (
    <button className="submit" type="submit" disabled={loading}>
      {loading ? <span className="spinner" /> : <>{children} <ArrowRight size={18} /></>}
    </button>
  )
}

function Hero() {
  return (
    <section className="hero">
      <div className="brand">
        <span className="brand-icon"><GraduationCap size={24} /></span>
        CES.ma
      </div>

      <div className="hero-body">
        <span className="pill"><Sparkles size={14} /> Votre espace d’apprentissage</span>
        <h2>Bienvenue dans votre <span>espace étudiant.</span></h2>
        <p>
          Accédez à votre espace personnel, gérez votre parcours d’apprentissage
          et restez connecté à tout ce qui compte.
        </p>
      </div>

      <div className="benefits">
        {BENEFITS.map(({ icon: Icon, text }) => (
          <div className="benefit" key={text}>
            <Icon size={20} />
            {text}
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------- Page ---------- */
export default function Login() {
  const navigate = useNavigate()
  const [view, setView] = useState('login') // login | signup | forgot

  const [login, setLogin] = useState({ email: '', password: '', remember: false })
  const [signup, setSignup] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [forgotEmail, setForgotEmail] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const notify = (text, ok = false) => { setMessage(text); setSuccess(ok) }

  const changeView = (next) => {
    setView(next)
    setErrors({})
    notify('')
    setShowPassword(false)
    setShowConfirm(false)
  }

  /* Enveloppe l’envoi asynchrone : validation -> chargement -> gestion d’erreur */
  const run = async (validate, action, fallback) => {
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setLoading(true)
    notify('')
    try { await action() }
    catch { notify(fallback) }
    finally { setLoading(false) }
  }

  const handleLogin = (e) => {
    e.preventDefault()
    run(
      () => ({
        email: validateEmail(login.email),
        password: login.password ? '' : 'Le mot de passe est obligatoire.',
      }),
      () => {
        const user = getUsers().find((u) => sameEmail(u.email, login.email))
        if (!user) return notify('Aucun compte trouvé avec cette adresse e-mail. Veuillez d’abord créer un compte.')
        if (user.password !== login.password) return notify('Mot de passe incorrect. Veuillez réessayer.')

        const session = JSON.stringify({ fullName: user.fullName, email: user.email })
        // « Se souvenir de moi » => session persistante, sinon effacée à la fermeture de l’onglet
        const store = login.remember ? localStorage : sessionStorage
        store.setItem(SESSION_KEY, session)
        navigate('/')
      },
      'Une erreur est survenue. Veuillez réessayer.',
    )
  }

  const handleSignup = (e) => {
    e.preventDefault()
    run(
      () => ({
        fullName: signup.fullName.trim().length < 2 ? 'Veuillez saisir votre nom complet.' : '',
        email: validateEmail(signup.email),
        password: signup.password.length < 8 ? 'Le mot de passe doit contenir au moins 8 caractères.' : '',
        confirmPassword: signup.confirmPassword !== signup.password ? 'Les mots de passe ne correspondent pas.' : '',
      }),
      () => {
        const users = getUsers()
        if (users.some((u) => sameEmail(u.email, signup.email))) {
          return notify('Un compte existe déjà avec cette adresse e-mail. Veuillez vous connecter.')
        }

        const newUser = {
          id: Date.now(),
          fullName: signup.fullName.trim(),
          email: signup.email.trim().toLowerCase(),
          password: signup.password,
        }
        saveUsers([...users, newUser])

        setLogin({ email: newUser.email, password: '', remember: false })
        setSignup({ fullName: '', email: '', password: '', confirmPassword: '' })
        setErrors({})
        setView('login')
        notify('Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.', true)
      },
      'Impossible d’enregistrer votre compte. Veuillez réessayer.',
    )
  }

  const handleForgot = (e) => {
    e.preventDefault()
    run(
      () => ({ email: validateEmail(forgotEmail) }),
      () => {
        const exists = getUsers().some((u) => sameEmail(u.email, forgotEmail))
        if (!exists) return notify('Aucun compte trouvé avec cette adresse e-mail.')
        notify('Votre compte existe. La récupération par e-mail n’est pas disponible en mode démo. Veuillez utiliser votre mot de passe enregistré.', true)
      },
      'Impossible de vérifier cette adresse e-mail. Veuillez réessayer.',
    )
  }

  return (
    <>
      <style>{styles}</style>

      <main className="auth">
        <Hero />

        <section className="panel">
          <div className="panel-inner" key={view}>
            {view !== 'forgot' && (
              <div className="tabs" role="tablist">
                <button type="button" role="tab" aria-selected={view === 'login'}
                  className={`tab ${view === 'login' ? 'active' : ''}`}
                  onClick={() => changeView('login')}>
                  Connexion
                </button>
                <button type="button" role="tab" aria-selected={view === 'signup'}
                  className={`tab ${view === 'signup' ? 'active' : ''}`}
                  onClick={() => changeView('signup')}>
                  Créer un compte
                </button>
              </div>
            )}

            {/* CONNEXION */}
            {view === 'login' && (
              <>
                <h1 className="title">Bon retour</h1>
                <p className="subtitle">Veuillez saisir vos informations pour vous connecter.</p>

                <form className="form" onSubmit={handleLogin} noValidate>
                  <Field id="login-email" label="Adresse e-mail" icon={Mail} type="email"
                    placeholder="nom@exemple.com" autoComplete="email"
                    value={login.email} error={errors.email}
                    onChange={(e) => setLogin({ ...login, email: e.target.value })} />

                  <Field id="login-password" label="Mot de passe" icon={Lock}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Saisissez votre mot de passe" autoComplete="current-password"
                    value={login.password} error={errors.password}
                    showPassword={showPassword} togglePassword={() => setShowPassword((v) => !v)}
                    onChange={(e) => setLogin({ ...login, password: e.target.value })} />

                  <div className="options">
                    <label className="remember">
                      <input type="checkbox" checked={login.remember}
                        onChange={(e) => setLogin({ ...login, remember: e.target.checked })} />
                      Se souvenir de moi
                    </label>
                    <button type="button" className="link" onClick={() => changeView('forgot')}>
                      Mot de passe oublié ?
                    </button>
                  </div>

                  <Message text={message} success={success} />
                  <SubmitButton loading={loading}>Se connecter</SubmitButton>
                </form>

                <p className="switch">
                  Vous n’avez pas encore de compte ?{' '}
                  <button type="button" className="link" onClick={() => changeView('signup')}>Inscrivez-vous</button>
                </p>
              </>
            )}

            {/* INSCRIPTION */}
            {view === 'signup' && (
              <>
                <h1 className="title">Créer un compte</h1>
                <p className="subtitle">Rejoignez CES.ma et commencez dès aujourd’hui.</p>

                <form className="form" onSubmit={handleSignup} noValidate>
                  <Field id="signup-name" label="Nom complet" icon={User} type="text"
                    placeholder="Votre nom complet" autoComplete="name"
                    value={signup.fullName} error={errors.fullName}
                    onChange={(e) => setSignup({ ...signup, fullName: e.target.value })} />

                  <Field id="signup-email" label="Adresse e-mail" icon={Mail} type="email"
                    placeholder="nom@exemple.com" autoComplete="email"
                    value={signup.email} error={errors.email}
                    onChange={(e) => setSignup({ ...signup, email: e.target.value })} />

                  <Field id="signup-password" label="Mot de passe" icon={Lock}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Au moins 8 caractères" autoComplete="new-password"
                    value={signup.password} error={errors.password}
                    showPassword={showPassword} togglePassword={() => setShowPassword((v) => !v)}
                    onChange={(e) => setSignup({ ...signup, password: e.target.value })}>
                    <StrengthMeter password={signup.password} />
                  </Field>

                  <Field id="signup-confirm" label="Confirmer le mot de passe" icon={Lock}
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Répétez votre mot de passe" autoComplete="new-password"
                    value={signup.confirmPassword} error={errors.confirmPassword}
                    showPassword={showConfirm} togglePassword={() => setShowConfirm((v) => !v)}
                    onChange={(e) => setSignup({ ...signup, confirmPassword: e.target.value })} />

                  <Message text={message} success={success} />
                  <SubmitButton loading={loading}>Créer le compte</SubmitButton>
                </form>

                <p className="switch">
                  Vous avez déjà un compte ?{' '}
                  <button type="button" className="link" onClick={() => changeView('login')}>Connectez-vous</button>
                </p>
              </>
            )}

            {/* MOT DE PASSE OUBLIÉ */}
            {view === 'forgot' && (
              <>
                <h1 className="title">Mot de passe oublié ?</h1>
                <p className="subtitle">Saisissez votre adresse e-mail pour vérifier votre compte.</p>

                <form className="form" onSubmit={handleForgot} noValidate>
                  <Field id="forgot-email" label="Adresse e-mail" icon={Mail} type="email"
                    placeholder="nom@exemple.com" autoComplete="email"
                    value={forgotEmail} error={errors.email}
                    onChange={(e) => setForgotEmail(e.target.value)} />

                  <Message text={message} success={success} />
                  <SubmitButton loading={loading}>Vérifier le compte</SubmitButton>
                </form>

                <button type="button" className="back" onClick={() => changeView('login')}>
                  <ArrowLeft size={16} /> Retour à la connexion
                </button>
              </>
            )}

            <div className="secure">
              <ShieldCheck size={15} /> Vos informations sont protégées et sécurisées
            </div>
          </div>
        </section>
      </main>
    </>
  )
}