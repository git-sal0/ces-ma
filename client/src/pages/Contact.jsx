import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle, ArrowRight, CheckCircle2, ChevronDown, Clock, HelpCircle, Headphones,
  Mail, MapPin, MessageSquare, Phone, Plus, Send, Tag, User,
} from 'lucide-react'

// Mettez les deux images dans src/assets/ (ou changez ces chemins).
import heroPhoto from '../assets/contact-hero.jpg'
import envelopeArt from '../assets/contact-envelope.png'

/* ---------- Contenu ---------- */

// Renseignez `value` quand les coordonnées officielles seront disponibles : la carte devient un vrai lien.
const CONTACT_INFO = [
  { id: 'email', icon: Mail, label: 'Adresse e-mail', hint: 'Écrivez-nous par e-mail', value: '', href: (v) => `mailto:${v}` },
  { id: 'phone', icon: Phone, label: 'Numéro de téléphone', hint: 'Appelez-nous directement', value: '', href: (v) => `tel:${v.replace(/\s/g, '')}` },
  { id: 'address', icon: MapPin, label: 'Adresse du bureau', hint: 'Retrouvez-nous sur la carte', value: '' },
  { id: 'hours', icon: Clock, label: 'Horaires de travail', hint: 'Nos disponibilités', value: '' },
]

const SUBJECTS = ['Questions sur les concours', 'Aide pour mon compte', 'Signaler une erreur', 'Proposer un concours', 'Autre']

const FAQS = [
  {
    q: 'Qu’est-ce que CES.ma ?',
    a: <>CES.ma est une archive en ligne des concours d’entrée des écoles marocaines d’enseignement supérieur, réunis en un seul endroit.</>,
  },
  {
    q: 'Comment créer un compte ?',
    a: <>Rendez-vous sur la <Link to="/login">page de connexion</Link> et ouvrez l’onglet « Créer un compte ». Il vous faut votre nom complet, une adresse e-mail valide et un mot de passe d’au moins 8 caractères.</>,
  },
  {
    q: 'J’ai oublié mon mot de passe. Que faire ?',
    a: <>Sur la <Link to="/login">page de connexion</Link>, sélectionnez « Mot de passe oublié ? » et saisissez votre adresse e-mail.</>,
  },
  {
    q: 'Comment signaler une erreur ou proposer un concours ?',
    a: <>Utilisez le formulaire de contact de cette page. Indiquez l’école, l’année et tout détail qui nous aide à retrouver le concours.</>,
  },
]

/* ---------- Logique du formulaire ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const LIMITS = { name: 80, email: 120, message: 1000 }
const FIELD_ORDER = ['name', 'email', 'subject', 'message']
const INITIAL = { name: '', email: '', subject: '', message: '' }

const validate = ({ name, email, subject, message }) => ({
  name: !name.trim() ? 'Veuillez saisir votre nom complet.' : name.trim().length < 2 ? 'Utilisez au moins 2 caractères.' : '',
  email: !email.trim() ? 'Veuillez saisir votre adresse e-mail.' : !EMAIL_RE.test(email.trim()) ? 'Veuillez saisir une adresse e-mail valide.' : '',
  subject: !subject ? 'Veuillez choisir un objet.' : '',
  message: !message.trim() ? 'Veuillez écrire votre message.' : message.trim().length < 10 ? 'Utilisez au moins 10 caractères.' : '',
})

// Le serveur n’a pas encore de point d’accès pour le contact : le formulaire fonctionne en démo côté navigateur.
const sendDemoMessage = () => new Promise((resolve) => setTimeout(resolve, 1000))

/* ---------- Styles ---------- */

const styles = `
.ct {
  --blue: #1f5fbf;
  --blue-dark: #123b7a;
  --blue-soft: #e4eefb;
  --blue-line: rgba(31,95,191,.35);
  --ink: #0f1f3a;
  --body: #43536b;
  --muted: #6b7a90;
  --line: #e3e8f0;
  --danger: #c62828;
  position: relative; background: #fff; color: var(--ink);
  font-size: 16px; line-height: 1.55; text-align: left; overflow-x: clip;
}
.ct *, .ct *::before, .ct *::after { box-sizing: border-box; }
.ct :where(h1, h2, h3, p) { margin: 0; }
.ct a { color: var(--blue); font-weight: 600; text-underline-offset: 3px; }
.ct button, .ct input, .ct textarea, .ct select { font-family: inherit; }
.ct-wrap { position: relative; z-index: 1; max-width: 1180px; margin: 0 auto; padding: 0 24px; }

/* Décors */
.ct-bg { position: absolute; pointer-events: none; z-index: 0; }
.ct-photo {
  top: 0; left: 0; width: min(620px, 46vw); aspect-ratio: 1000 / 332;
  background: var(--hero-photo) 0 0 / 100% 100% no-repeat;
  -webkit-mask-image: linear-gradient(to right, #000 55%, transparent 100%), linear-gradient(to bottom, #000 50%, transparent 100%);
  -webkit-mask-composite: source-in; mask-composite: intersect;
  mask-image: linear-gradient(to right, #000 55%, transparent 100%), linear-gradient(to bottom, #000 50%, transparent 100%);
}
.ct-wave-top { top: 0; right: 0; width: 46%; height: 380px; }
.ct-wave-bottom-l { left: 0; bottom: 0; width: 34%; height: 150px; }
.ct-wave-bottom-r { right: 0; bottom: 0; width: 34%; height: 150px; }
.ct-dots {
  width: 96px; height: 96px;
  background-image: radial-gradient(var(--dot, #3b82d6) 3px, transparent 3.5px);
  background-size: 20px 20px;
}
.ct-dots.d1 { top: 120px; right: 36px; --dot: #fff; }
.ct-dots.d2 { top: 380px; left: 24px; opacity: .55; }
.ct-dots.d3 { bottom: 150px; right: 18px; opacity: .4; }

/* Hero */
.ct-hero { position: relative; z-index: 1; padding: 12px 0 28px; text-align: center; }
.ct-pill {
  display: inline-flex; align-items: center; gap: 8px; padding: 7px 18px;
  border: 1px solid var(--blue-line); border-radius: 999px; background: rgba(255,255,255,.85);
  color: var(--blue-dark); font-size: 15px; font-weight: 700;
}
.ct-hero h1 { margin-top: 8px; font-size: clamp(40px, 6vw, 56px); line-height: 1.1; font-weight: 800; letter-spacing: -1.2px; }
.ct-hero h1 span { color: var(--blue); }
.ct-sub { margin-top: 8px; font-size: 18px; color: var(--ink); }
.ct-swoosh { display: block; width: 160px; height: 8px; margin: 2px auto 0; }

/* Cartes de contact */
.ct-cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; max-width: 1020px; margin: 28px auto 0; }
.ct-card {
  display: flex; align-items: center; gap: 14px; padding: 20px 18px;
  background: #fff; border-radius: 16px; color: var(--ink); text-decoration: none;
  box-shadow: 0 10px 30px -14px rgba(15,31,58,.28), 0 0 0 1px rgba(15,31,58,.03);
  transition: transform .2s, box-shadow .2s;
}
.ct-card:hover { transform: translateY(-3px); box-shadow: 0 18px 34px -16px rgba(31,95,191,.45); }
.ct-card:focus-visible, .ct-btn:focus-visible, .ct-faq-btn:focus-visible, .ct-faq-all:focus-visible { outline: 3px solid rgba(31,95,191,.45); outline-offset: 2px; }
.ct-card-icon { flex-shrink: 0; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: var(--blue); color: #fff; }
.ct-card-text { flex: 1; min-width: 0; }
.ct-card-label { display: block; font-size: 16.5px; font-weight: 700; line-height: 1.25; }
.ct-card-value { display: block; margin-top: 2px; font-size: 14px; color: var(--body); overflow-wrap: anywhere; }
.ct-card-go { flex-shrink: 0; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--blue-soft); color: var(--blue); }

/* Formulaire + image */
.ct-main { display: grid; grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr); gap: 34px; margin-top: 30px; align-items: start; }
.ct-form-card { padding: 28px 40px 40px; background: #fff; border-radius: 20px; box-shadow: 0 16px 44px -20px rgba(15,31,58,.25); }
.ct-form-head { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
.ct-form-head svg { flex-shrink: 0; color: var(--blue-dark); }
.ct-form-head h2 { font-size: 26px; font-weight: 750; letter-spacing: -.5px; line-height: 1.2; }
.ct-form-head p { margin-top: 2px; font-size: 14px; color: var(--body); }
.ct-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 24px; align-items: start; }
.ct-field { min-width: 0; }
.ct-field.msg { grid-column: 2; grid-row: 2 / span 2; }
.ct-field label { display: block; margin-bottom: 6px; font-size: 14.5px; font-weight: 700; }
.ct-control { position: relative; display: flex; align-items: center; }
.ct-control.top { align-items: flex-start; }
.ct-control > svg:first-child { position: absolute; left: 14px; color: var(--blue-dark); pointer-events: none; }
.ct-control.top > svg:first-child { top: 14px; }
.ct-input {
  width: 100%; height: 44px; padding: 0 14px 0 44px; background: #fff;
  border: 1px solid #d3dae6; border-radius: 10px; color: var(--ink); font-size: 14.5px; outline: none; appearance: none;
  transition: border-color .2s, box-shadow .2s;
}
select.ct-input { padding-right: 40px; cursor: pointer; }
select.ct-input:invalid { color: #76849a; }
.ct-chevron { position: absolute; right: 14px; color: var(--blue-dark); pointer-events: none; }
textarea.ct-input { height: auto; min-height: 150px; padding: 12px 14px 12px 44px; resize: vertical; line-height: 1.55; }
.ct-input::placeholder { color: #76849a; }
.ct-input:focus { border-color: var(--blue); box-shadow: 0 0 0 4px rgba(31,95,191,.14); }
.ct-input.invalid { border-color: var(--danger); }
.ct-foot { display: flex; justify-content: space-between; gap: 10px; }
.ct-foot:not(:empty) { margin-top: 5px; }
.ct-error { display: flex; align-items: center; gap: 5px; color: var(--danger); font-size: 13px; }
.ct-count { margin-left: auto; font-size: 12.5px; color: var(--muted); font-variant-numeric: tabular-nums; }

.ct-submit-row { grid-column: 1; align-self: end; padding-top: 14px; }
.ct-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  height: 50px; padding: 0 30px; border: 0; border-radius: 999px; cursor: pointer;
  background: linear-gradient(180deg, #2a6fd6, #123b7a); color: #fff; font-size: 16px; font-weight: 700;
  box-shadow: 0 12px 22px -10px rgba(31,95,191,.7); transition: transform .2s, box-shadow .2s;
}
.ct-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 16px 26px -10px rgba(31,95,191,.8); }
.ct-btn:disabled { opacity: .8; cursor: wait; }
.ct-spinner { width: 17px; height: 17px; border-radius: 50%; border: 2px solid rgba(255,255,255,.4); border-top-color: #fff; animation: ct-spin .7s linear infinite; }
@keyframes ct-spin { to { transform: rotate(360deg); } }

.ct-feedback { grid-column: 1 / -1; display: flex; gap: 12px; padding: 13px 16px; border-radius: 12px; font-size: 14px; }
.ct-feedback strong { display: block; }
.ct-feedback svg { flex-shrink: 0; margin-top: 2px; }
.ct-feedback.success { background: var(--blue-soft); color: var(--blue-dark); }
.ct-feedback.error { background: #fdecea; color: #8e1c1c; }
.ct-note { grid-column: 1 / -1; font-size: 12.5px; color: var(--muted); }

.ct-art { display: block; width: 100%; height: auto; border-radius: 16px; box-shadow: 0 16px 44px -20px rgba(15,31,58,.35); }

/* FAQ */
.ct-faq { padding: 42px 0 150px; }
.ct-faq-head { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; padding: 0 12px; }
.ct-faq-badge { flex-shrink: 0; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--blue-dark); color: #fff; }
.ct-faq-head h2 { font-size: 24px; font-weight: 750; letter-spacing: -.4px; line-height: 1.2; }
.ct-faq-head p { font-size: 14.5px; color: var(--body); }
.ct-faq-all {
  margin-left: auto; display: inline-flex; align-items: center; gap: 8px; padding: 9px 20px;
  border: 1px solid var(--blue-line); border-radius: 999px; background: var(--blue-soft);
  color: var(--blue-dark); font-size: 14.5px; font-weight: 700; cursor: pointer;
}
.ct-faq-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 28px; align-items: start; }
.ct-faq-item { background: #fff; border-radius: 12px; box-shadow: 0 6px 18px -12px rgba(15,31,58,.3), 0 0 0 1px var(--line); }
.ct-faq-q { margin: 0; font-size: inherit; }
.ct-faq-btn {
  width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 13px 22px; border: 0; border-radius: 12px; background: transparent;
  color: var(--ink); font-size: 15px; font-weight: 700; text-align: left; cursor: pointer;
}
.ct-faq-icon { flex-shrink: 0; color: var(--ink); transition: transform .25s; }
.ct-faq-item.open .ct-faq-icon { transform: rotate(45deg); }
.ct-faq-panel { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .25s ease, visibility .25s; }
.ct-faq-item.open .ct-faq-panel { grid-template-rows: 1fr; visibility: visible; }
.ct-faq-panel > div { overflow: hidden; }
.ct-faq-panel p { padding: 0 22px 16px; color: var(--body); font-size: 14.5px; }

@media (max-width: 1000px) {
  .ct-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ct-main { grid-template-columns: 1fr; }
  .ct-art { max-width: 520px; margin: 0 auto; }
}
@media (max-width: 720px) {
  .ct-wrap { padding: 0 16px; }
  .ct-photo { width: 100%; opacity: .45; }
  .ct-dots { display: none; }
  .ct-cards { grid-template-columns: 1fr; }
  .ct-form-card { padding: 22px 18px 28px; }
  .ct-form { grid-template-columns: 1fr; }
  .ct-field.msg { grid-column: 1; grid-row: auto; }
  .ct-submit-row { grid-column: 1; }
  .ct-faq-list { grid-template-columns: 1fr; }
  .ct-faq-head { flex-wrap: wrap; }
  .ct-faq-all { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .ct *, .ct *::before, .ct *::after { animation: none !important; transition: none !important; }
}
`

/* ---------- Petits composants ---------- */

function Field({ id, label, icon: Icon, error, hint, top, className = '', children }) {
  return (
    <div className={`ct-field ${className}`}>
      <label htmlFor={id}>{label} *</label>
      <div className={`ct-control ${top ? 'top' : ''}`}>
        <Icon size={18} aria-hidden="true" />
        {children}
      </div>
      <div className="ct-foot">
        {error && (
          <p className="ct-error" id={`${id}-error`}>
            <AlertCircle size={14} aria-hidden="true" /> {error}
          </p>
        )}
        {hint}
      </div>
    </div>
  )
}

function FaqItem({ index, q, a, open, onToggle }) {
  return (
    <div className={`ct-faq-item ${open ? 'open' : ''}`}>
      <h3 className="ct-faq-q">
        <button
          type="button" id={`ct-faq-btn-${index}`} className="ct-faq-btn"
          aria-expanded={open} aria-controls={`ct-faq-panel-${index}`} onClick={onToggle}
        >
          {q}
          <Plus className="ct-faq-icon" size={20} aria-hidden="true" />
        </button>
      </h3>
      <div id={`ct-faq-panel-${index}`} role="region" aria-labelledby={`ct-faq-btn-${index}`} className="ct-faq-panel">
        <div><p>{a}</p></div>
      </div>
    </div>
  )
}

const Wave = ({ className, transform }) => (
  <svg className={`ct-bg ${className}`} viewBox="0 0 600 380" preserveAspectRatio="none" aria-hidden="true"
       style={transform ? { transform } : undefined}>
    <defs>
      <linearGradient id={`g-${className}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#dbe8fb" stopOpacity=".9" />
        <stop offset="1" stopColor="#3b82d6" stopOpacity=".95" />
      </linearGradient>
    </defs>
    <path d="M600 0 V300 C470 340 420 200 300 170 C220 150 200 60 140 0 Z" fill={`url(#g-${className})`} />
  </svg>
)

/* ---------- Page ---------- */

function Contact() {
  const [values, setValues] = useState(INITIAL)
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [feedback, setFeedback] = useState(null)
  const [openFaq, setOpenFaq] = useState([])
  const fieldRefs = useRef({})

  const errors = validate(values)
  const loading = status === 'loading'
  const shown = (name) => (touched[name] ? errors[name] : '')

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (status === 'success' || status === 'error') {
      setStatus('idle')
      setFeedback(null)
    }
  }
  const handleBlur = (e) => setTouched((prev) => ({ ...prev, [e.target.name]: true }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setTouched({ name: true, email: true, subject: true, message: true })

    const firstInvalid = FIELD_ORDER.find((n) => errors[n])
    if (firstInvalid) {
      setStatus('error')
      setFeedback({ title: 'Votre message n’a pas été envoyé', detail: 'Veuillez corriger les champs signalés et réessayer.' })
      fieldRefs.current[firstInvalid]?.focus()
      return
    }

    const firstName = values.name.trim().split(/\s+/)[0]
    setStatus('loading')
    setFeedback(null)
    try {
      await sendDemoMessage(values)
      setValues(INITIAL)
      setTouched({})
      setStatus('success')
      setFeedback({
        title: 'Message validé avec succès',
        detail: `Merci, ${firstName}. Ce formulaire est en mode démo : aucun e-mail n’a été envoyé et votre message n’a pas été enregistré.`,
      })
    } catch {
      setStatus('error')
      setFeedback({ title: 'Une erreur est survenue', detail: 'Nous n’avons pas pu traiter votre message. Veuillez réessayer dans un instant.' })
    }
  }

  const bind = (name) => ({
    id: `ct-${name}`,
    name,
    value: values[name],
    maxLength: LIMITS[name],
    onChange: handleChange,
    onBlur: handleBlur,
    disabled: loading,
    className: `ct-input ${shown(name) ? 'invalid' : ''}`,
    'aria-invalid': Boolean(shown(name)),
    'aria-describedby': shown(name) ? `ct-${name}-error` : undefined,
    ref: (el) => { fieldRefs.current[name] = el },
  })

  const goToForm = (e) => {
    e.preventDefault()
    document.getElementById('ct-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const toggleFaq = (i) => setOpenFaq((prev) => (prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i]))
  const allOpen = openFaq.length === FAQS.length

  return (
    <>
      <style>{styles}</style>
      <div className="ct" style={{ '--hero-photo': `url(${heroPhoto})` }}>
        {/* Arrière-plan décoratif */}
        <div className="ct-bg ct-photo" aria-hidden="true" />
        <Wave className="ct-wave-top" />
        <i className="ct-bg ct-dots d1" aria-hidden="true" />
        <i className="ct-bg ct-dots d2" aria-hidden="true" />
        <i className="ct-bg ct-dots d3" aria-hidden="true" />

        <div className="ct-wrap">
          <header className="ct-hero">
            <span className="ct-pill"><Headphones size={18} aria-hidden="true" /> Contactez-nous</span>
            <h1>Contactez-<span>nous</span></h1>
            <p className="ct-sub">Une question, une suggestion ou besoin d’aide ? Nous sommes là pour vous !</p>
            <svg className="ct-swoosh" viewBox="0 0 160 8" aria-hidden="true">
              <path d="M2 5 Q80 0 158 4" stroke="#1f5fbf" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </svg>
          </header>

          <section className="ct-cards" aria-label="Informations de contact">
            {CONTACT_INFO.map(({ id, icon: Icon, label, hint, value, href }) => {
              const live = Boolean(value && href)
              return (
                <a
                  key={id}
                  className="ct-card"
                  href={live ? href(value) : '#ct-form'}
                  onClick={live ? undefined : goToForm}
                  aria-label={`${label} : ${value || 'bientôt disponible'}`}
                >
                  <span className="ct-card-icon"><Icon size={24} aria-hidden="true" /></span>
                  <span className="ct-card-text">
                    <span className="ct-card-label">{label}</span>
                    <span className="ct-card-value">{value || hint}</span>
                  </span>
                  <span className="ct-card-go"><ArrowRight size={16} aria-hidden="true" /></span>
                </a>
              )
            })}
          </section>

          <section className="ct-main" id="ct-form">
            <div className="ct-form-card">
              <div className="ct-form-head">
                <Send size={34} strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <h2>Envoyez-nous un message</h2>
                  <p>Remplissez le formulaire ci-dessous et nous vous répondrons dès que possible.</p>
                </div>
              </div>

              <form className="ct-form" onSubmit={handleSubmit} noValidate>
                <Field id="ct-name" label="Nom complet" icon={User} error={shown('name')}>
                  <input {...bind('name')} type="text" placeholder="Saisissez votre nom complet" autoComplete="name" />
                </Field>

                <Field id="ct-email" label="Adresse e-mail" icon={Mail} error={shown('email')}>
                  <input {...bind('email')} type="email" placeholder="Saisissez votre e-mail" autoComplete="email" />
                </Field>

                <Field id="ct-subject" label="Objet" icon={Tag} error={shown('subject')}>
                  <select {...bind('subject')} required>
                    <option value="" disabled>Choisissez un objet</option>
                    {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronDown className="ct-chevron" size={18} aria-hidden="true" />
                </Field>

                <Field
                  id="ct-message" label="Message" icon={MessageSquare} top className="msg" error={shown('message')}
                  hint={<span className="ct-count">{values.message.length}/{LIMITS.message}</span>}
                >
                  <textarea {...bind('message')} rows={5} placeholder="Écrivez votre message..." />
                </Field>

                <div className="ct-submit-row">
                  <button type="submit" className="ct-btn" disabled={loading}>
                    {loading ? (
                      <><span className="ct-spinner" aria-hidden="true" /> Envoi en cours...</>
                    ) : (
                      <><Send size={18} aria-hidden="true" /> Envoyer le message <ArrowRight size={18} aria-hidden="true" /></>
                    )}
                  </button>
                </div>

                <div style={{ gridColumn: '1 / -1' }} aria-live="polite">
                  {feedback && (
                    <div className={`ct-feedback ${status === 'success' ? 'success' : 'error'}`} role={status === 'success' ? 'status' : 'alert'}>
                      {status === 'success' ? <CheckCircle2 size={20} aria-hidden="true" /> : <AlertCircle size={20} aria-hidden="true" />}
                      <div><strong>{feedback.title}</strong>{feedback.detail}</div>
                    </div>
                  )}
                </div>

                <p className="ct-note">Mode démo : votre message est vérifié dans le navigateur mais n’est ni envoyé ni enregistré.</p>
              </form>
            </div>

            <img className="ct-art" src={envelopeArt} alt="Une enveloppe avec le message « We are here to help! »" />
          </section>

          <section className="ct-faq" id="ct-faq">
            <div className="ct-faq-head">
              <span className="ct-faq-badge"><HelpCircle size={26} aria-hidden="true" /></span>
              <div>
                <h2>Questions fréquentes</h2>
                <p>Retrouvez des réponses rapides aux questions courantes.</p>
              </div>
              <button type="button" className="ct-faq-all" onClick={() => setOpenFaq(allOpen ? [] : FAQS.map((_, i) => i))}>
                {allOpen ? 'Masquer toutes les FAQ' : 'Voir toutes les FAQ'} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="ct-faq-list">
              {FAQS.map((item, i) => (
                <FaqItem key={item.q} index={i} q={item.q} a={item.a} open={openFaq.includes(i)} onToggle={() => toggleFaq(i)} />
              ))}
            </div>
          </section>
        </div>

        <Wave className="ct-wave-bottom-l" transform="scale(-1, -1)" />
        <Wave className="ct-wave-bottom-r" transform="scaleY(-1)" />
      </div>
    </>
  )
}

export default Contact