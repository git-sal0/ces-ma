import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import studentsPhoto from '../assets/about-students.png'
import studyPhoto from '../assets/about-study.png'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Eye,
  FileText,
  GraduationCap,
  Lightbulb,
  School,
  Search,
  Target,
} from 'lucide-react'

const TEAM = [
  { name: 'hanane-oss', url: 'https://github.com/hanane-oss' },
  { name: 'Laaroussy', url: 'https://github.com/Laaroussy' },
  { name: 'git-sal0', url: 'https://github.com/git-sal0' },
  { name: 'hasfabani75-source', url: 'https://github.com/hasfabani75-source' },
]

const PROBLEMS = [
  {
    icon: Search,
    title: 'Infos dispersées',
    text: 'Dates, épreuves, conditions d’admission : il faut souvent visiter plusieurs sites pour tout retrouver.',
  },
  {
    icon: FileText,
    title: 'Infos incomplètes',
    text: 'Beaucoup de ressources en ligne sont anciennes, partielles ou difficiles à vérifier.',
  },
  {
    icon: Target,
    title: 'Manque de repères',
    text: 'Sans vision claire des écoles et du programme, difficile de savoir par où commencer.',
  },
]

const STEPS = [
  {
    icon: Compass,
    title: 'Choisissez votre voie',
    text: 'Découvrez les écoles et les concours qui correspondent à votre parcours et à vos objectifs.',
  },
  {
    icon: Search,
    title: 'Rassemblez l’essentiel',
    text: 'Retrouvez au même endroit les cours, les fiches et les épreuves des années précédentes.',
  },
  {
    icon: BookOpen,
    title: 'Révisez à votre rythme',
    text: 'Entraînez-vous, mesurez vos progrès et avancez avec méthode jusqu’au jour J.',
  },
]

// L’ordre compte : il pilote la mise en page « bento » sur grand écran.
const RESOURCES = [
  { icon: BookOpen, title: 'Cours', text: 'Des supports pour revoir les notions essentielles.', variant: 'wide' },
  { icon: GraduationCap, title: 'Anciens sujets', text: 'Entraînez-vous avec les épreuves des années précédentes.', variant: 'tall' },
  { icon: FileText, title: 'Fiches de révision', text: 'Des synthèses courtes pour réviser efficacement.', variant: '' },
  { icon: Lightbulb, title: 'Conseils', text: 'Des méthodes pour organiser vos révisions et vos épreuves.', variant: '' },
  { icon: School, title: 'Découverte des écoles', text: 'Comparez les établissements et les concours qui vous correspondent.', variant: 'wide' },
]

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap');

.ab {
  --blue: #2160dc;
  --blue-dark: #1a4fb8;
  --navy: #172747;
  --sky: #eef4ff;
  --body: #4f5f78;
  --line: #dfe7f5;
  --amber: #f5b041;

  font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: var(--navy);
  background: #fff;
  font-size: 16px;
  line-height: 1.65;
  text-align: left;
  overflow-x: clip;
}
.ab *, .ab *::before, .ab *::after { box-sizing: border-box; }
.ab h1, .ab h2, .ab h3, .ab p, .ab figure { margin: 0; }
.ab a { color: inherit; }
.ab :focus-visible { outline: 3px solid var(--blue); outline-offset: 4px; border-radius: 6px; }

/* Base */
.ab-wrap { width: min(1180px, calc(100% - 48px)); margin: 0 auto; }
.ab-section { position: relative; padding: 80px 0; }
.ab-tint { background: var(--sky); }
.ab-display {
  font-family: 'Manrope', sans-serif;
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.035em;
  color: var(--navy);
}
.ab-h2 { font-size: clamp(34px, 4.6vw, 58px); }
.ab-head { max-width: 680px; }
.ab-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--navy);
}
.ab-eyebrow::before {
  content: '';
  width: 28px;
  height: 3px;
  border-radius: 3px;
  background: var(--blue);
}
.ab-lead { font-size: 18px; line-height: 1.75; color: var(--body); max-width: 580px; }

/* Buttons */
.ab-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 54px;
  padding: 0 26px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  transition: transform .25s ease, background .25s ease, color .25s ease, box-shadow .25s ease;
}
.ab-btn svg { transition: transform .25s ease; }
.ab-btn:hover svg { transform: translateX(4px); }
.ab-btn:hover { transform: translateY(-2px); }
.ab-btn-primary { background: var(--blue); color: #fff; box-shadow: 0 14px 30px -12px rgba(33,96,220,.6); }
.ab-btn-primary:hover { background: var(--blue-dark); }
.ab-btn-ghost { color: var(--navy); box-shadow: inset 0 0 0 2px var(--navy); }
.ab-btn-ghost:hover { background: var(--navy); color: #fff; }
.ab-btn-light { background: #fff; color: var(--navy); }
.ab-btn-light:hover { background: var(--amber); }
.ab-btn-ghost-light { color: #fff; box-shadow: inset 0 0 0 2px #fff; }
.ab-btn-ghost-light:hover { background: #fff; color: var(--navy); }

/* Reveal on scroll */
.ab-reveal { opacity: 0; transform: translateY(32px); transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1); }
.ab-reveal.is-in { opacity: 1; transform: none; }
.ab-d1 { transition-delay: .08s; }
.ab-d2 { transition-delay: .16s; }
.ab-d3 { transition-delay: .24s; }

/* HERO */
.ab-hero { position: relative; padding: 72px 0 84px; overflow: hidden; background: #fff; }
.ab-hero-blob {
  position: absolute;
  right: -180px;
  top: -140px;
  width: 620px;
  height: 620px;
  border-radius: 50%;
  background: var(--sky);
  z-index: 0;
}
.ab-hero-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: center;
}
.ab-hero h1 { font-size: clamp(44px, 6.6vw, 88px); margin-top: 22px; }
.ab-hero .ab-lead { margin-top: 26px; }
.ab-hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 36px; }
.ab-photo { position: relative; margin: 0; width: 100%; justify-self: end; }
.ab-photo::before {
  content: '';
  position: absolute;
  inset: 24px -18px -18px 24px;
  border-radius: 28px;
  background: var(--navy);
  z-index: 0;
}
.ab-photo img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 28px;
  box-shadow: 0 30px 60px -30px rgba(23,39,71,.45);
}

/* CONSTAT */
.ab-constat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 48px;
}
.ab-card {
  padding: 34px;
  border-radius: 28px;
  border: 1px solid var(--line);
  background: #fff;
  transition: transform .35s ease, box-shadow .35s ease, border-color .35s ease;
}
.ab-card:hover { transform: translateY(-6px); box-shadow: 0 24px 46px -26px rgba(23,39,71,.35); border-color: transparent; }
.ab-card h3 {
  font-family: 'Manrope', sans-serif;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -.02em;
  margin-top: 22px;
}
.ab-card p { margin-top: 10px; color: var(--body); font-size: 15px; }
.ab-icon {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: var(--sky);
  color: var(--blue);
}

/* ÉTAPES */
.ab-steps {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
  margin-top: 56px;
  list-style: none;
  padding: 0;
}
.ab-steps::before {
  content: '';
  position: absolute;
  top: 28px;
  left: 16%;
  right: 16%;
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--blue) 0 10px, transparent 10px 20px);
  opacity: .35;
}
.ab-step { position: relative; text-align: left; }
.ab-step-num {
  position: relative;
  z-index: 1;
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--navy);
  color: #fff;
  font-family: 'Manrope', sans-serif;
  font-size: 18px;
  font-weight: 800;
  box-shadow: 0 0 0 8px #fff;
}
.ab-step h3 {
  font-family: 'Manrope', sans-serif;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -.02em;
  margin-top: 26px;
}
.ab-step p { margin-top: 10px; color: var(--body); font-size: 15px; max-width: 320px; }

/* MISSION / VISION */
.ab-split { display: grid; grid-template-columns: 1fr 1fr; }
.ab-split-panel {
  position: relative;
  overflow: hidden;
  padding: 72px 8vw;
  min-height: 440px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.ab-split-panel h2 { font-size: clamp(38px, 4.4vw, 56px); margin-top: 20px; }
.ab-split-panel p { margin-top: 24px; font-size: 17px; line-height: 1.75; max-width: 470px; }
.ab-panel-navy { background: var(--navy); color: #fff; }
.ab-panel-navy .ab-eyebrow { color: #fff; }
.ab-panel-navy .ab-eyebrow::before { background: var(--amber); }
.ab-panel-navy .ab-display { color: #fff; }
.ab-panel-navy p { color: rgba(255,255,255,.82); }
.ab-panel-light { background: var(--sky); }
.ab-panel-light p { color: var(--body); }
.ab-panel-icon {
  position: absolute;
  right: 8vw;
  top: 64px;
  width: 84px;
  height: 84px;
  display: grid;
  place-items: center;
  border-radius: 24px;
  background: rgba(255,255,255,.1);
  color: var(--amber);
}
.ab-panel-light .ab-panel-icon { background: #fff; color: var(--blue); }
.ab-split-panel::after {
  content: '';
  position: absolute;
  width: 320px;
  height: 320px;
  right: -120px;
  bottom: -140px;
  border-radius: 50%;
  border: 46px solid rgba(255,255,255,.06);
  pointer-events: none;
}

/* RESSOURCES (bento) */
.ab-bento {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: minmax(200px, auto);
  gap: 20px;
  margin-top: 48px;
}
.ab-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
  padding: 32px;
  border-radius: 28px;
  background: var(--sky);
  text-decoration: none;
  overflow: hidden;
  transition: transform .35s ease, box-shadow .35s ease;
}
.ab-tile:hover { transform: translateY(-6px); box-shadow: 0 24px 46px -24px rgba(23,39,71,.35); }
.ab-tile-wide { grid-column: span 2; }
.ab-tile-tall { grid-row: span 3; background: var(--navy); color: #fff; }
.ab-tile-tall .ab-tile-title { color: #fff; }
.ab-tile-tall .ab-tile-text { color: rgba(255,255,255,.82); }
.ab-tile-tall .ab-tile-icon { background: var(--amber); color: var(--navy); }
.ab-tile-tall .ab-tile-go { color: #fff; }
.ab-tile-icon {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: var(--navy);
  color: #fff;
  transition: transform .35s ease;
}
.ab-tile:hover .ab-tile-icon { transform: rotate(-8deg) scale(1.06); }
.ab-tile-title {
  display: block;
  font-family: 'Manrope', sans-serif;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -.02em;
  color: var(--navy);
}
.ab-tile-text { display: block; margin-top: 8px; color: var(--body); font-size: 15px; }
.ab-tile-go {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  font-size: 14px;
  font-weight: 700;
  color: var(--navy);
}
.ab-tile-go svg { transition: transform .3s ease; }
.ab-tile:hover .ab-tile-go svg { transform: translate(3px, -3px); }
.ab-tile-deco {
  position: absolute;
  right: -30px;
  top: -30px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: #fff;
}
.ab-tile-tall .ab-tile-deco { background: rgba(255,255,255,.06); }
.ab-tile-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: .25;
  pointer-events: none;
}
.ab-tile > *:not(.ab-tile-deco):not(.ab-tile-bg) { position: relative; z-index: 1; }

/* ÉQUIPE + AVIS */
.ab-team-grid { display: grid; grid-template-columns: .8fr 1.2fr; gap: 70px; align-items: start; }
.ab-team-intro { margin-top: 20px; font-size: 17px; color: var(--body); max-width: 520px; }
.ab-team-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.ab-team-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 64px;
  padding: 0 22px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #fff;
  font-family: 'Manrope', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: var(--navy);
  text-decoration: none;
  word-break: break-all;
  transition: border-color .25s ease, transform .25s ease;
}
.ab-team-row:hover { border-color: var(--blue); transform: translateY(-3px); }
.ab-team-row svg { flex-shrink: 0; color: var(--blue); }
.ab-notice {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 22px;
  align-items: start;
  margin-top: 48px;
  padding: 34px;
  border-radius: 28px;
  background: #fff7e6;
  border: 1px solid #f5d28a;
}
.ab-notice-icon {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: var(--amber);
  color: var(--navy);
}
.ab-notice h3 {
  font-family: 'Manrope', sans-serif;
  font-size: 22px;
  font-weight: 800;
}
.ab-notice p { margin-top: 10px; color: var(--body); font-size: 15px; }

/* CTA */
.ab-cta {
  position: relative;
  overflow: hidden;
  padding: 72px 7vw;
  border-radius: 40px;
  background: var(--navy);
  color: #fff;
}
.ab-cta h2 { margin-top: 18px; font-size: clamp(38px, 5vw, 64px); color: #fff; max-width: 820px; }
.ab-cta p { margin-top: 20px; font-size: 18px; color: rgba(255,255,255,.85); max-width: 560px; }
.ab-cta-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 36px; }
.ab-cta .ab-eyebrow { color: #fff; }
.ab-cta .ab-eyebrow::before { background: var(--amber); }
.ab-cta-shape { position: absolute; border-radius: 50%; pointer-events: none; }
.ab-cta-shape-a { width: 380px; height: 380px; right: -110px; top: -150px; border: 56px solid rgba(255,255,255,.06); }
.ab-cta-shape-b { width: 140px; height: 140px; right: 12%; bottom: -60px; background: var(--blue); }
.ab-cta-shape-c { width: 26px; height: 26px; left: 46%; top: 36px; background: #fff; opacity: .5; }
.ab-cta-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: .18;
  pointer-events: none;
}
.ab-cta-content { position: relative; z-index: 1; }

/* RESPONSIVE */
@media (max-width: 1000px) {
  .ab-hero-grid { grid-template-columns: 1fr; }
  .ab-photo { justify-self: center; max-width: 560px; }
  .ab-constat-grid { grid-template-columns: 1fr; }
  .ab-steps { grid-template-columns: 1fr; gap: 44px; }
  .ab-steps::before { display: none; }
  .ab-team-grid { grid-template-columns: 1fr; gap: 40px; }
  .ab-split { grid-template-columns: 1fr; }
  .ab-split-panel { min-height: 0; padding: 80px 8vw; }
  .ab-bento { grid-template-columns: repeat(2, 1fr); }
  .ab-tile-tall { grid-row: auto; }
}
@media (max-width: 760px) {
  .ab-section { padding: 60px 0; }
  .ab-hero { padding-top: 44px; }
  .ab-bento { grid-template-columns: 1fr; }
  .ab-tile-wide { grid-column: auto; }
  .ab-cta { border-radius: 28px; padding: 64px 26px; }
  .ab-panel-icon { position: static; margin-bottom: 26px; }
}
@media (max-width: 520px) {
  .ab-wrap { width: calc(100% - 32px); }
  .ab-hero h1 { font-size: 44px; }
  .ab-hero-actions .ab-btn, .ab-cta-actions .ab-btn { width: 100%; justify-content: center; }
  .ab-team-list { grid-template-columns: 1fr; }
  .ab-notice { grid-template-columns: 1fr; padding: 26px; }
  .ab-split-panel { padding: 68px 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .ab *, .ab *::before, .ab *::after { animation: none !important; transition: none !important; }
  .ab-reveal { opacity: 1; transform: none; }
}

/* EDITORIAL REDESIGN */
.ab {
  --blue: #315fce;
  --blue-dark: #244da9;
  --navy: #17243a;
  --sky: #f5f3ee;
  --body: #657084;
  --line: #e5e1d8;
  --amber: #e8b45c;
  background: #fbfaf7;
  color: var(--navy);
  font-family: 'DM Sans', sans-serif;
}
.ab-wrap { width: min(1160px, calc(100% - 64px)); }
.ab-section { padding: 104px 0; }
.ab-tint { background: #f3f1eb; }
.ab-display { font-family: 'Playfair Display', Georgia, serif; font-weight: 700; letter-spacing: -.035em; line-height: 1.08; }
.ab-h2 { font-size: clamp(32px, 4vw, 49px); }
.ab-eyebrow { font-size: 11px; letter-spacing: .19em; color: #667085; }
.ab-eyebrow::before { width: 22px; height: 2px; background: var(--blue); }
.ab-lead { font-size: 16px; line-height: 1.85; color: #687386; }

.ab-btn { min-height: 48px; padding: 0 22px; border-radius: 7px; font-size: 13px; }
.ab-btn-primary { background: var(--blue); box-shadow: none; }
.ab-btn-primary:hover { background: var(--blue-dark); }
.ab-btn-ghost { box-shadow: inset 0 0 0 1px #cbd1dc; color: var(--navy); }
.ab-btn-ghost:hover { background: var(--navy); color: #fff; }

.ab-hero { padding: 86px 0 110px; background: #fbfaf7; }
.ab-hero-blob { width: 520px; height: 520px; right: -230px; top: -130px; background: #f0eee7; }
.ab-hero-grid { grid-template-columns: 1.02fr .98fr; gap: 76px; }
.ab-hero h1 { max-width: 620px; font-size: clamp(42px, 5.3vw, 68px); margin-top: 24px; }
.ab-hero .ab-lead { margin-top: 22px; max-width: 510px; }
.ab-hero-actions { margin-top: 30px; gap: 12px; }
.ab-photo { max-width: 520px; }
.ab-photo::before { inset: 18px -18px -18px 18px; border-radius: 2px; background: #dce4f3; }
.ab-photo img { aspect-ratio: 4 / 4.3; border-radius: 2px; box-shadow: 0 22px 50px -35px rgba(23,36,58,.5); }

.ab-constat-grid { gap: 0; margin-top: 54px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.ab-card { padding: 30px 30px 34px 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
.ab-card + .ab-card { padding-left: 30px; border-left: 1px solid var(--line); }
.ab-card:hover { transform: translateY(-3px); box-shadow: none; border-color: var(--line); }
.ab-icon { width: 44px; height: 44px; border-radius: 10px; background: #e9eef9; color: var(--blue); }
.ab-card h3, .ab-step h3, .ab-notice h3 { font-family: 'DM Sans', sans-serif; font-size: 17px; font-weight: 700; letter-spacing: -.02em; }
.ab-card h3 { margin-top: 19px; }
.ab-card p, .ab-step p { font-size: 14px; line-height: 1.8; color: var(--body); }

.ab-steps { gap: 42px; margin-top: 58px; }
.ab-steps::before { top: 22px; left: 13%; right: 13%; background: linear-gradient(90deg, #b9c8e8, #d8dce4); opacity: 1; }
.ab-step-num { width: 46px; height: 46px; border-radius: 50%; background: #fff; color: var(--blue); border: 1px solid #d9e1f1; box-shadow: 0 0 0 7px #f3f1eb; font-family: 'DM Sans', sans-serif; font-size: 15px; }
.ab-step h3 { margin-top: 22px; }

.ab-split { grid-template-columns: 1fr 1fr; }
.ab-split-panel { min-height: 410px; padding: 70px clamp(34px, 7vw, 100px); }
.ab-panel-navy { background: #17243a; }
.ab-panel-light { background: #eaeef5; }
.ab-split-panel h2 { font-size: clamp(34px, 4vw, 49px); margin-top: 22px; max-width: 440px; }
.ab-split-panel p { font-size: 15px; line-height: 1.85; margin-top: 20px; }
.ab-panel-icon { width: 64px; height: 64px; border-radius: 14px; top: 54px; right: 7vw; }
.ab-panel-light .ab-panel-icon { background: rgba(255,255,255,.8); }

.ab-bento { grid-template-columns: 1.15fr .85fr 1fr; grid-auto-rows: minmax(190px, auto); gap: 14px; margin-top: 52px; }
.ab-tile { padding: 27px; border-radius: 4px; background: #f0f2f6; gap: 20px; }
.ab-tile:hover { transform: translateY(-4px); box-shadow: 0 16px 35px -28px rgba(23,36,58,.45); }
.ab-tile-wide { grid-column: span 1; }
.ab-tile-tall { grid-row: span 2; background: #17243a; }
.ab-tile-icon { width: 46px; height: 46px; border-radius: 10px; background: #dfe7f7; color: var(--blue); }
.ab-tile-tall .ab-tile-icon { background: #e8b45c; color: #17243a; }
.ab-tile-title { font-family: 'DM Sans', sans-serif; font-size: 18px; font-weight: 700; letter-spacing: -.02em; }
.ab-tile-text { font-size: 13px; line-height: 1.7; color: #69758a; }
.ab-tile-tall .ab-tile-text { color: rgba(255,255,255,.76); }
.ab-tile-go { margin-top: 13px; font-size: 12px; color: var(--blue); }
.ab-tile-tall .ab-tile-go { color: #fff; }
.ab-tile-deco { width: 90px; height: 90px; right: -38px; top: -38px; background: rgba(255,255,255,.65); }
.ab-tile-tall .ab-tile-deco { background: rgba(255,255,255,.06); }
.ab-tile-bg { opacity: .14; }

.ab-team-grid { grid-template-columns: .9fr 1.1fr; gap: 80px; }
.ab-team-intro { font-size: 15px; line-height: 1.85; }
.ab-team-list { gap: 10px; }
.ab-team-row { min-height: 58px; padding: 0 17px; border-radius: 5px; background: #fbfaf7; border-color: #e3e0d8; font-family: 'DM Sans', sans-serif; font-size: 13px; }
.ab-notice { margin-top: 58px; padding: 27px 30px; border-radius: 5px; background: #fbf5e9; border: 1px solid #eadfc8; gap: 18px; }
.ab-notice-icon { width: 44px; height: 44px; border-radius: 9px; }
.ab-notice h3 { font-size: 16px; }
.ab-notice p { font-size: 13px; line-height: 1.8; }

.ab-cta { padding: 70px clamp(30px, 7vw, 88px); border-radius: 5px; background: #17243a; }
.ab-cta h2 { max-width: 720px; font-size: clamp(36px, 4.5vw, 56px); }
.ab-cta p { font-size: 15px; line-height: 1.8; }
.ab-cta .ab-eyebrow { color: #e7eaf0; }
.ab-cta-bg { opacity: .12; }
.ab-cta-shape-b { background: #315fce; opacity: .7; }

@media (max-width: 1000px) {
  .ab-hero-grid { gap: 42px; }
  .ab-team-grid { gap: 40px; }
  .ab-bento { grid-template-columns: repeat(2, 1fr); }
  .ab-tile-tall { grid-row: auto; }
}
@media (max-width: 760px) {
  .ab-wrap { width: min(100% - 40px, 600px); }
  .ab-section { padding: 70px 0; }
  .ab-hero { padding: 58px 0 76px; }
  .ab-hero-grid { grid-template-columns: 1fr; gap: 44px; }
  .ab-hero h1 { font-size: clamp(40px, 10vw, 56px); }
  .ab-photo { justify-self: start; max-width: 500px; }
  .ab-constat-grid { grid-template-columns: 1fr; }
  .ab-card, .ab-card + .ab-card { padding: 24px 0; border-left: 0; border-bottom: 1px solid var(--line); }
  .ab-card:last-child { border-bottom: 0; }
  .ab-steps { gap: 34px; }
  .ab-steps::before { display: none; }
  .ab-split { grid-template-columns: 1fr; }
  .ab-split-panel { min-height: 0; padding: 58px 30px; }
  .ab-panel-icon { position: static; margin-bottom: 25px; }
  .ab-bento { grid-template-columns: 1fr; }
  .ab-tile-wide { grid-column: auto; }
  .ab-cta { padding: 55px 27px; }
}
@media (max-width: 520px) {
  .ab-wrap { width: calc(100% - 36px); }
  .ab-hero-actions .ab-btn, .ab-cta-actions .ab-btn { width: 100%; justify-content: center; }
  .ab-team-list { grid-template-columns: 1fr; }
  .ab-notice { grid-template-columns: 1fr; padding: 24px; }
}

/* WHITE + BLUE THEME */
.ab {
  background: #ffffff;
  color: #17243a;
  --blue: #2563eb;
  --blue-dark: #1d4ed8;
  --navy: #17243a;
  --sky: #f6f8fc;
  --body: #657084;
  --line: #e6eaf1;
}
.ab-section,
.ab-hero,
.ab-tint { background: #ffffff; }
.ab-tint { background: #f8faff; }
.ab-hero-blob { background: #f3f7ff; }
.ab-btn-primary,
.ab-btn-light {
  background: #2563eb;
  color: #ffffff;
  box-shadow: none;
}
.ab-btn-primary:hover,
.ab-btn-light:hover { background: #1d4ed8; color: #ffffff; }
.ab-btn-ghost,
.ab-btn-ghost-light {
  color: #2563eb;
  background: #ffffff;
  box-shadow: inset 0 0 0 1px #2563eb;
}
.ab-btn-ghost:hover,
.ab-btn-ghost-light:hover { background: #2563eb; color: #ffffff; }
.ab-photo::before { background: #dce8ff; }
.ab-step-num { background: #ffffff; color: #2563eb; border-color: #d7e3fb; box-shadow: 0 0 0 7px #f8faff; }
.ab-panel-navy,
.ab-panel-light {
  background: #ffffff;
  color: #17243a;
}
.ab-panel-navy .ab-eyebrow,
.ab-panel-navy .ab-display { color: #17243a; }
.ab-panel-navy .ab-eyebrow::before { background: #2563eb; }
.ab-panel-navy p,
.ab-panel-light p { color: #657084; }
.ab-panel-icon,
.ab-panel-light .ab-panel-icon { background: #eff5ff; color: #2563eb; }
.ab-split-panel::after { border-color: rgba(37,99,235,.06); }
.ab-tile,
.ab-tile-tall { background: #ffffff; border: 1px solid #e6eaf1; color: #17243a; }
.ab-tile-title,
.ab-tile-tall .ab-tile-title { color: #17243a; }
.ab-tile-text,
.ab-tile-tall .ab-tile-text { color: #657084; }
.ab-tile-icon,
.ab-tile-tall .ab-tile-icon { background: #eff5ff; color: #2563eb; }
.ab-tile-go,
.ab-tile-tall .ab-tile-go { color: #2563eb; }
.ab-tile-deco,
.ab-tile-tall .ab-tile-deco { background: #f3f7ff; }
.ab-tile-bg { opacity: .06; }
.ab-cta {
  background: #f4f7ff;
  color: #17243a;
  border: 1px solid #e3ebfb;
}
.ab-cta h2 { color: #17243a; }
.ab-cta p { color: #657084; }
.ab-cta .ab-eyebrow { color: #2563eb; }
.ab-cta .ab-eyebrow::before { background: #2563eb; }
.ab-cta-bg { opacity: .04; }
.ab-cta-shape-a { border-color: rgba(37,99,235,.08); }
.ab-cta-shape-b { background: #dce8ff; opacity: 1; }
.ab-cta-shape-c { background: #2563eb; opacity: .35; }
.ab-team-row { background: #ffffff; }
.ab-notice { background: #f8faff; border-color: #e3ebfb; }

/* Images visibles dans les sections Anciens sujets et CTA */
.ab-tile-tall {
  position: relative;
  overflow: hidden;
  padding-top: 190px;
  background: #ffffff;
}
.ab-tile-tall .ab-tile-bg {
  position: absolute;
  inset: 0 0 auto;
  display: block;
  width: 100%;
  height: 170px;
  object-fit: cover;
  opacity: 1;
  z-index: 0;
}
.ab-tile-tall::after {
  content: '';
  position: absolute;
  inset: 95px 0 auto;
  height: 80px;
  background: linear-gradient(180deg, rgba(255,255,255,0), #ffffff);
  pointer-events: none;
  z-index: 0;
}
.ab-tile-tall > *:not(.ab-tile-bg) { position: relative; z-index: 1; }

/* CTA : image en arrière-plan, texte et boutons au premier plan */
.ab-cta {
  position: relative;
  display: block;
  min-height: 420px;
  overflow: hidden;
  padding: 58px clamp(26px, 6vw, 72px);
  background: #f4f7ff;
  border: 1px solid #e3ebfb;
}
.ab-cta-content {
  position: relative;
  z-index: 3;
  width: 100%;
  max-width: 850px;
}
.ab-cta h2 {
  max-width: 760px;
  color: #17243a;
  text-shadow: 0 1px 8px rgba(255,255,255,.8);
}
.ab-cta p {
  color: #46546b;
  text-shadow: 0 1px 8px rgba(255,255,255,.9);
}
.ab-cta-bg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  object-fit: cover;
  object-position: center 48%;
  opacity: .28;
  z-index: 1;
  border-radius: 0;
  pointer-events: none;
}
.ab-cta .ab-btn-light {
  background: #2563eb;
  color: #ffffff;
}
.ab-cta .ab-btn-light:hover { background: #1d4ed8; }
.ab-cta .ab-btn-ghost-light {
  color: #2563eb;
  background: rgba(255,255,255,.88);
  box-shadow: inset 0 0 0 1.5px #2563eb;
}
.ab-cta .ab-btn-ghost-light:hover {
  background: #eff5ff;
  color: #1d4ed8;
}
.ab-cta-shape { z-index: 2; }
.ab-cta-shape-a { border-color: rgba(37,99,235,.12); }
.ab-cta-shape-b { right: 8%; bottom: 8%; background: #dce8ff; opacity: .65; }
.ab-cta-shape-c { background: #2563eb; opacity: .25; }

@media (max-width: 760px) {
  .ab-cta { min-height: 390px; padding: 38px 22px; }
  .ab-cta-content { width: 100%; }
  .ab-cta-bg { object-position: 58% center; opacity: .22; }
  .ab-cta-shape-b { right: 8%; bottom: 6%; }
}
`

function About() {
  useEffect(() => {
    const nodes = document.querySelectorAll('.ab .ab-reveal')
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-in'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    )
    nodes.forEach((node) => observer.observe(node))
    const fallback = setTimeout(() => {
      document.querySelectorAll('.ab .ab-reveal:not(.is-in)').forEach((node) => node.classList.add('is-in'))
    }, 2500)
    return () => {
      clearTimeout(fallback)
      observer.disconnect()
    }
  }, [])

  return (
    <>
      <style>{styles}</style>

      <main className="ab">
        {/* HERO */}
        <section className="ab-hero" aria-labelledby="ab-hero-title">
          <div className="ab-hero-blob" aria-hidden="true" />
          <div className="ab-wrap ab-hero-grid">
            <div>
              <span className="ab-eyebrow ab-reveal">Pourquoi CES.ma ?</span>
              <h1 id="ab-hero-title" className="ab-display ab-reveal ab-d1">
                Toutes les infos du concours, au même endroit.
              </h1>
              <p className="ab-lead ab-reveal ab-d2">
                Chaque année, des milliers d’étudiants marocains cherchent sur internet les informations
                sur les concours d’accès aux écoles supérieures. Elles sont dispersées, parfois
                incomplètes ou dépassées. CES.ma les réunit dans un seul espace, pour vous faire gagner
                du temps et préparer votre avenir sereinement.
              </p>
              <div className="ab-hero-actions ab-reveal ab-d3">
                <Link to="/login" className="ab-btn ab-btn-primary">
                  Commencer <ArrowRight size={18} />
                </Link>
                <Link to="/" className="ab-btn ab-btn-ghost">
                  Explorer la plateforme
                </Link>
              </div>
            </div>

            <figure className="ab-photo ab-reveal ab-d2">
              <img
                src={studentsPhoto}
                alt="Des étudiants travaillent ensemble à une table de bibliothèque, entourés de livres"
                loading="eager"
              />
            </figure>
          </div>
        </section>

        {/* LE CONSTAT */}
        <section className="ab-section" aria-labelledby="ab-problem-title">
          <div className="ab-wrap">
            <div className="ab-head ab-reveal">
              <span className="ab-eyebrow">Le constat</span>
              <h2 id="ab-problem-title" className="ab-display ab-h2" style={{ marginTop: 20 }}>
                Pourquoi c’est difficile aujourd’hui.
              </h2>
            </div>
            <div className="ab-constat-grid">
              {PROBLEMS.map(({ icon: Icon, title, text }, i) => (
                <article key={title} className={`ab-card ab-reveal ab-d${i + 1}`}>
                  <span className="ab-icon" aria-hidden="true">
                    <Icon size={24} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* COMMENT ÇA MARCHE */}
        <section className="ab-section ab-tint" aria-labelledby="ab-steps-title">
          <div className="ab-wrap">
            <div className="ab-head ab-reveal">
              <span className="ab-eyebrow">Comment ça marche</span>
              <h2 id="ab-steps-title" className="ab-display ab-h2" style={{ marginTop: 20 }}>
                Trois étapes, sans vous perdre.
              </h2>
            </div>
            <ol className="ab-steps">
              {STEPS.map(({ title, text }, i) => (
                <li key={title} className={`ab-step ab-reveal ab-d${i + 1}`}>
                  <span className="ab-step-num" aria-hidden="true">{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* MISSION & VISION */}
        <section className="ab-split" aria-label="Mission et vision">
          <article className="ab-split-panel ab-panel-navy ab-reveal">
            <span className="ab-panel-icon" aria-hidden="true">
              <Target size={38} />
            </span>
            <span className="ab-eyebrow">Notre mission</span>
            <h2 className="ab-display">Rendre la préparation plus simple.</h2>
            <p>
              Regrouper les informations et les ressources utiles à la préparation des concours
              d’entrée aux écoles supérieures marocaines, pour les rendre faciles à trouver et à comprendre.
            </p>
          </article>

          <article className="ab-split-panel ab-panel-light ab-reveal ab-d1">
            <span className="ab-panel-icon" aria-hidden="true">
              <Eye size={38} />
            </span>
            <span className="ab-eyebrow">Notre vision</span>
            <h2 className="ab-display">Un repère pour chaque candidat.</h2>
            <p>
              Devenir la référence des étudiants marocains qui préparent leur avenir académique
              avec méthode et confiance.
            </p>
          </article>
        </section>

        {/* RESSOURCES */}
        <section className="ab-section" aria-labelledby="ab-res-title">
          <div className="ab-wrap">
            <div className="ab-head ab-reveal">
              <span className="ab-eyebrow">Ce que vous trouvez</span>
              <h2 id="ab-res-title" className="ab-display ab-h2" style={{ marginTop: 20 }}>
                Des ressources pour chaque étape.
              </h2>
            </div>

            <div className="ab-bento">
              {RESOURCES.map(({ icon: Icon, title, text, variant }, i) => (
                <Link
                  to="/"
                  key={title}
                  className={`ab-tile ab-reveal ab-d${(i % 3) + 1} ${variant ? `ab-tile-${variant}` : ''}`}
                >
                  <span className="ab-tile-deco" aria-hidden="true" />
                  {variant === 'tall' && (
                    <img className="ab-tile-bg" src={studentsPhoto} alt="" aria-hidden="true" loading="lazy" />
                  )}
                  <span className="ab-tile-icon" aria-hidden="true">
                    <Icon size={26} />
                  </span>
                  <span>
                    <span className="ab-tile-title">{title}</span>
                    <span className="ab-tile-text">{text}</span>
                    <span className="ab-tile-go">
                      Découvrir <ArrowRight size={16} />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ÉQUIPE + AVIS */}
        <section className="ab-section ab-tint" aria-labelledby="ab-team-title">
          <div className="ab-wrap">
            <div className="ab-team-grid">
              <div className="ab-reveal">
                <span className="ab-eyebrow">Notre équipe</span>
                <h2 id="ab-team-title" className="ab-display ab-h2" style={{ marginTop: 20 }}>
 Les personnes qui ont créé CES.ma.                </h2>
                <p className="ab-team-intro">
                  CES.ma est un projet réalisé par cette équipe. Chaque membre a participé à la collecte,
    à l’organisation et à la mise en ligne des informations du site.
                </p>
              </div>
              <ul className="ab-team-list">
                {TEAM.map(({ name, url }, i) => (
                  <li key={name} className={`ab-reveal ab-d${i + 1}`}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="ab-team-row">
                      <span>{name}</span>
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="ab-notice ab-reveal" aria-labelledby="ab-notice-title">
              <span className="ab-notice-icon" aria-hidden="true">
                <AlertTriangle size={26} />
              </span>
              <div>
                <h3 id="ab-notice-title">Avis important sur les informations</h3>
                <p>
                  Les informations présentées sur CES.ma sont rassemblées à partir de sources publiques
                  disponibles sur internet. Elles ne sont pas officielles et ne remplacent pas les
                  communications des établissements ou des organismes organisateurs. Vérifiez toujours
                  les dates, les conditions et les modalités directement auprès des écoles concernées.
                </p>
                <p>
                  L’équipe de CES.ma assume la responsabilité de la sélection et de la présentation de ces
                  contenus. Si vous constatez une erreur, contactez-nous pour que nous la corrigions.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="ab-section" aria-labelledby="ab-cta-title">
          <div className="ab-wrap">
            <div className="ab-cta ab-reveal">
              <span className="ab-cta-shape ab-cta-shape-a" aria-hidden="true" />
              <span className="ab-cta-shape ab-cta-shape-b" aria-hidden="true" />
              <span className="ab-cta-shape ab-cta-shape-c" aria-hidden="true" />

              <div className="ab-cta-content">
                <span className="ab-eyebrow">Votre prochaine étape</span>
                <h2 id="ab-cta-title" className="ab-display">
                  Prêt à préparer votre concours avec CES.ma ?
                </h2>
                <p>Rejoignez la plateforme, explorez les ressources et avancez à votre rythme.</p>
                <div className="ab-cta-actions">
                  <Link to="/login" className="ab-btn ab-btn-light">
                    <GraduationCap size={20} /> Rejoindre CES.ma <ArrowRight size={18} />
                  </Link>
                  <Link to="/contact" className="ab-btn ab-btn-ghost-light">
                    Nous contacter
                  </Link>
                </div>
              </div>
              <img
                className="ab-cta-bg"
                src={studyPhoto}
                alt="Étudiants en train de travailler et de préparer leurs examens"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

export default About