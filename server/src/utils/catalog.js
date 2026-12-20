const slugify = (v = '') =>
  String(v)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const titleCase = (v = '') =>
  String(v).replace(/(^|[\s,'’-])(\p{L})/gu, (_m, sep, ch) => sep + ch.toUpperCase());

// Schools shown by the front end. Used by the seed script only.
const CATALOG = [
  { type: 'ENCG', fullName: 'École Nationale de Commerce et de Gestion',
    cities: ['Agadir', 'Casablanca', 'Settat', 'Tanger', 'Marrakech', 'Oujda', 'El Jadida', 'Fès', 'Kénitra', 'Béni Mellal', 'Dakhla'] },
  { type: 'ENSA', fullName: 'École Nationale des Sciences Appliquées',
    cities: ['Agadir', 'Al Hoceima', 'Fès', 'Kénitra', 'Marrakech', 'Oujda', 'Safi', 'Tanger', 'Tétouan'] },
  { type: 'ENSIAS', fullName: "École Nationale Supérieure d'Informatique et d'Analyse des Systèmes", cities: ['Rabat'] },
  { type: 'EHTP', fullName: 'École Hassania des Travaux Publics', cities: ['Casablanca'] },
  { type: 'EST', fullName: 'École Supérieure de Technologie',
    cities: ['Agadir', 'Casablanca', 'Fès', 'Meknès', 'Oujda', 'Salé', 'Safi', 'Laâyoune'] },
  { type: 'FST', fullName: 'Faculté des Sciences et Techniques',
    cities: ['Béni Mellal', 'Errachidia', 'Fès', 'Marrakech', 'Mohammedia', 'Settat', 'Tanger'] },
  { type: 'ENSAM', fullName: "École Nationale Supérieure d'Arts et Métiers", cities: ['Casablanca', 'Meknès', 'Rabat'] },
  { type: 'INPT', fullName: 'Institut National des Postes et Télécommunications', cities: ['Rabat'] },
  { type: 'ISCAE', fullName: "Institut Supérieur de Commerce et d'Administration des Entreprises", cities: ['Casablanca', 'Rabat'] },
  { type: 'IAV', fullName: 'Institut Agronomique et Vétérinaire Hassan II', cities: ['Rabat'] },
  { type: 'Médecine', fullName: 'Faculté de Médecine',
    cities: ['Agadir', 'Casablanca', 'Fès', 'Marrakech', 'Oujda', 'Rabat', 'Tanger'] },
  { type: 'Pharmacie', fullName: 'Faculté de Pharmacie', cities: ['Casablanca', 'Rabat'] },
];

// Filières that existed in the front-end demo data (schoolSlug -> names).
// Every other school gets one default filière "Concours général" so you can add concours right away.
const BASE_FILIERES = [
  { schoolSlug: 'encg-agadir', names: ['Management', 'Finance'] },
  { schoolSlug: 'encg-casablanca', names: ['Marketing'] },
  { schoolSlug: 'ensa-agadir', names: ['Génie informatique'] },
  { schoolSlug: 'est-laayoune', names: ['Développement web, mobile et agents IA'] },
];

// "ecole superieure de technologie" -> "EST" (used to link concours imported with free-text fields)
function typeFromInstitut(institut = '') {
  const n = String(institut).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const rules = [
    [/arts et metiers|ensam/, 'ENSAM'],
    [/ensias|informatique et d.analyse/, 'ENSIAS'],
    [/ehtp|travaux publics/, 'EHTP'],
    [/inpt|postes et telecom/, 'INPT'],
    [/iscae|administration des entreprises/, 'ISCAE'],
    [/\biav\b|agronomique/, 'IAV'],
    [/commerce et de gestion|encg/, 'ENCG'],
    [/sciences appliquees|\bensa\b/, 'ENSA'],
    [/sciences et techniques|\bfst\b/, 'FST'],
    [/technologie|\best\b/, 'EST'],
    [/pharmacie/, 'Pharmacie'],
    [/medecine/, 'Médecine'],
  ];
  const hit = rules.find(([rx]) => rx.test(n));
  return hit ? hit[1] : null;
}

module.exports = { slugify, titleCase, CATALOG, BASE_FILIERES, typeFromInstitut };