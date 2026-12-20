// Look of each school type (card image, color theme, display name).
// The schools themselves come from the database; a type missing here still works (no image, plain name).
export const TYPE_META = {
  encg: { label: 'ENCG', theme: 'theme-encg', image: '/images/encg.jpg' },
  ensa: { label: 'ENSA', theme: 'theme-ensa', image: '/images/ensa.jpg' },
  ensias: { label: 'ENSIAS', theme: 'theme-ensias', image: '/images/ensias.jpg' },
  ehtp: { label: 'EHTP', theme: 'theme-ehtp', image: '/images/ehtp.jpg' },
  est: { label: 'EST', theme: 'theme-est', image: '/images/est.jpeg' },
  fst: { label: 'FST', theme: 'theme-fst', image: '/images/fst.jpeg' },
  ensam: { label: 'ENSAM', theme: 'theme-ensam', image: '/images/ensam.jpg' },
  inpt: { label: 'INPT', theme: 'theme-inpt', image: '/images/inpt.png' },
  iscae: { label: 'ISCAE', theme: 'theme-iscae', image: '/images/iscae.webp' },
  iav: { label: 'IAV Hassan II', theme: 'theme-iav', image: '' },
  medecine: { label: 'Faculté de Médecine', theme: 'theme-medecine', image: '/images/faculte-medecine.jpg' },
  pharmacie: { label: 'Faculté de Pharmacie', theme: 'theme-pharmacie', image: '' },
}

export function typeMeta(slug, type = '') {
  return TYPE_META[slug] || { label: type || slug, theme: '', image: '' }
}