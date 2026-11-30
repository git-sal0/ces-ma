// Fake database. Same field names as the future MongoDB collections.
// Pages never import this file: they go through services/.

export const baseSchools = [
  {
    _id: 's1',
    slug: 'encg-agadir',
    name: 'ENCG Agadir',
    type: 'ENCG',
    city: 'Agadir',
    description: "École Nationale de Commerce et de Gestion d'Agadir.",
    logoUrl: '',
  },
  {
    _id: 's2',
    slug: 'encg-casablanca',
    name: 'ENCG Casablanca',
    type: 'ENCG',
    city: 'Casablanca',
    description: 'École Nationale de Commerce et de Gestion de Casablanca.',
    logoUrl: '',
  },
  {
    _id: 's3',
    slug: 'ensa-agadir',
    name: 'ENSA Agadir',
    type: 'ENSA',
    city: 'Agadir',
    description: "École Nationale des Sciences Appliquées d'Agadir.",
    logoUrl: '',
  },
]

export const baseFilieres = [
  { _id: 'f1', slug: 'management', name: 'Management', schoolId: 's1' },
  { _id: 'f2', slug: 'finance', name: 'Finance', schoolId: 's1' },
  { _id: 'f3', slug: 'marketing', name: 'Marketing', schoolId: 's2' },
  { _id: 'f4', slug: 'genie-informatique', name: 'Génie informatique', schoolId: 's3' },
]

export const baseExams = [
  {
    _id: 'e1',
    filiereId: 'f1',
    year: 2024,
    title: 'Concours ENCG Agadir 2024 - Management',
    description:
      'Épreuve de culture générale et de logique. Durée : 2 heures. Calculatrice interdite.',
    fileUrl: '/sample/exam-sample.pdf',
    fileName: 'concours-encg-agadir-2024-management.pdf',
    // Placeholder links: replace with real cloud links
    cloudLinks: [
      { label: 'Google Drive - Sujet 2024', url: 'https://drive.google.com/' },
      { label: 'Google Drive - Corrigé 2024', url: 'https://drive.google.com/' },
    ],
    hasQuiz: true,
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    _id: 'e2',
    filiereId: 'f1',
    year: 2023,
    title: 'Concours ENCG Agadir 2023 - Management',
    description: 'Épreuve de mathématiques et de langues.',
    fileUrl: '/sample/exam-sample.pdf',
    fileName: 'concours-encg-agadir-2023-management.pdf',
    cloudLinks: [{ label: 'Dropbox - Sujet 2023', url: 'https://www.dropbox.com/' }],
    hasQuiz: false,
    createdAt: '2026-11-02T10:00:00.000Z',
  },
  {
    _id: 'e3',
    filiereId: 'f2',
    year: 2024,
    title: 'Concours ENCG Agadir 2024 - Finance',
    description: "Épreuve de comptabilité et d'économie.",
    fileUrl: '/sample/exam-sample.pdf',
    fileName: 'concours-encg-agadir-2024-finance.pdf',
    cloudLinks: [],
    hasQuiz: false,
    createdAt: '2026-11-03T10:00:00.000Z',
  },
  {
    _id: 'e4',
    filiereId: 'f3',
    year: 2024,
    title: 'Concours ENCG Casablanca 2024 - Marketing',
    description: 'Épreuve de culture générale.',
    fileUrl: '/sample/exam-sample.pdf',
    fileName: 'concours-encg-casablanca-2024-marketing.pdf',
    cloudLinks: [],
    hasQuiz: false,
    createdAt: '2026-11-04T10:00:00.000Z',
  },
  {
    _id: 'e5',
    filiereId: 'f4',
    year: 2024,
    title: 'Concours ENSA Agadir 2024 - Génie informatique',
    description: 'Épreuve de mathématiques et de physique.',
    fileUrl: '/sample/exam-sample.pdf',
    fileName: 'concours-ensa-agadir-2024-genie-informatique.pdf',
    cloudLinks: [],
    hasQuiz: false,
    createdAt: '2026-11-05T10:00:00.000Z',
  },
]

function toSlug(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const sampleCatalog = [
  {
    type: 'ENCG',
    fullName: 'École Nationale de Commerce et de Gestion',
    cities: [
      ['Agadir', [2025, 2024, 2023, 2022]],
      ['Casablanca', [2025, 2024, 2023]],
      ['Settat', [2025, 2024, 2023]],
      ['Tanger', [2025, 2024]],
      ['Marrakech', [2025, 2024]],
      ['Oujda', [2025, 2024]],
      ['El Jadida', [2025, 2024]],
      ['Fès', [2025, 2024]],
      ['Kénitra', [2025, 2024]],
      ['Béni Mellal', [2025, 2024]],
      ['Dakhla', [2025, 2024]],
    ],
  },
  {
    type: 'ENSA',
    fullName: 'École Nationale des Sciences Appliquées',
    cities: [
      ['Agadir', [2025, 2024, 2023, 2022]],
      ['Al Hoceima', [2025, 2024, 2023]],
      ['Fès', [2025, 2024, 2023]],
      ['Kénitra', [2025, 2024, 2023]],
      ['Marrakech', [2025, 2024, 2023]],
      ['Oujda', [2025, 2024, 2023]],
      ['Safi', [2025, 2024, 2023]],
      ['Tanger', [2025, 2024, 2023]],
      ['Tétouan', [2025, 2024, 2023]],
    ],
  },
  {
    type: 'ENSIAS',
    fullName: "École Nationale Supérieure d'Informatique et d'Analyse des Systèmes",
    cities: [['Rabat', [2025, 2024, 2023, 2022]]],
  },  {
    type: 'EHTP',
    fullName: 'École Hassania des Travaux Publics',
    cities: [['Casablanca', [2025, 2024, 2023]]],
  },
  {
    type: 'EST',
    fullName: 'École Supérieure de Technologie',
    cities: [
      ['Agadir', [2025, 2024, 2023]],
      ['Casablanca', [2025, 2024]],
      ['Fès', [2025, 2024]],
      ['Meknès', [2025, 2024]],
      ['Oujda', [2025, 2024]],
      ['Salé', [2025, 2024]],
      ['Safi', [2025, 2024]],
    ],
  },
  {
    type: 'FST',
    fullName: 'Faculté des Sciences et Techniques',
    cities: [
      ['Béni Mellal', [2025, 2024]],
      ['Errachidia', [2025, 2024]],
      ['Fès', [2025, 2024, 2023]],
      ['Marrakech', [2025, 2024, 2023]],
      ['Mohammedia', [2025, 2024]],
      ['Settat', [2025, 2024]],
      ['Tanger', [2025, 2024, 2023]],
    ],
  },
  {
    type: 'ENSAM',
    fullName: "École Nationale Supérieure d'Arts et Métiers",
    cities: [
      ['Casablanca', [2025, 2024, 2023]],
      ['Meknès', [2025, 2024, 2023]],
      ['Rabat', [2025, 2024]],
    ],
  },
  {
    type: 'INPT',
    fullName: 'Institut National des Postes et Télécommunications',
    cities: [['Rabat', [2025, 2024, 2023]]],
  },
  {
    type: 'ISCAE',
    fullName: "Institut Supérieur de Commerce et d'Administration des Entreprises",
    cities: [
      ['Casablanca', [2025, 2024, 2023]],
      ['Rabat', [2025, 2024]],
    ],
  },
  {
    type: 'IAV',
    fullName: 'Institut Agronomique et Vétérinaire Hassan II',
    cities: [['Rabat', [2025, 2024, 2023]]],
  },
  {
    type: 'Médecine',
    fullName: 'Faculté de Médecine',
    cities: [
      ['Agadir', [2025, 2024]],
      ['Casablanca', [2025, 2024, 2023]],
      ['Fès', [2025, 2024]],
      ['Marrakech', [2025, 2024]],
      ['Oujda', [2025, 2024]],
      ['Rabat', [2025, 2024, 2023]],
      ['Tanger', [2025, 2024]],
    ],
  },
  {
    type: 'Pharmacie',
    fullName: 'Faculté de Pharmacie',
    cities: [
      ['Casablanca', [2025, 2024]],
      ['Rabat', [2025, 2024]],
    ],
  },
]

const generatedSchools = []
const generatedFilieres = []
const generatedExams = []

for (const { type, fullName, cities } of sampleCatalog) {
  for (const [city, years] of cities) {
    const key = `${toSlug(type)}-${toSlug(city)}`

    let school = baseSchools.find((s) => s.type === type && s.city === city)
    if (!school) {
      school = {
        _id: `gs-${key}`,
        slug: key,
        name: `${type} ${city}`,
        type,
        city,
        description: `${fullName} - ${city}.`,
        logoUrl: '',
      }
      generatedSchools.push(school)
    }

    let filiere = [...baseFilieres, ...generatedFilieres].find((f) => f.schoolId === school._id)
    if (!filiere) {
      filiere = { _id: `gf-${key}`, slug: 'concours-general', name: 'Concours général', schoolId: school._id }
      generatedFilieres.push(filiere)
    }

    const knownYears = baseExams
      .filter((e) => baseFilieres.some((f) => f._id === e.filiereId && f.schoolId === school._id))
      .map((e) => e.year)

    for (const year of years) {
      if (knownYears.includes(year)) continue
      generatedExams.push({
        _id: `gx-${key}-${year}`,
        filiereId: filiere._id,
        year,
        title: `Concours ${type} ${city} ${year}`,
        description: 'Épreuve de démonstration (données fictives).',
        fileUrl: '/sample/exam-sample.pdf',
        fileName: `concours-${key}-${year}.pdf`,
        cloudLinks: [],
        hasQuiz: false,
        createdAt: `${year}-06-15T10:00:00.000Z`,
      })
    }
  }
}

export const schools = [...baseSchools, ...generatedSchools]
export const filieres = [...baseFilieres, ...generatedFilieres]
export const exams = [...baseExams, ...generatedExams]
export const users = [
  { _id: 'u1', name: 'Étudiant Demo', email: 'demo@ces.ma', role: 'user' },
  { _id: 'u2', name: 'Salma B.', email: 'salma@ces.ma', role: 'user' },
  { _id: 'u3', name: 'Yassine K.', email: 'yassine@ces.ma', role: 'user' },
  
]

export const comments = [
  {
    _id: 'cm1',
    examId: 'e1',
    userId: 'u2',
    userName: 'Salma B.',
    text: "Les questions de logique étaient plus difficiles que l'année dernière. Bon courage !",
    createdAt: '2026-11-10T09:30:00.000Z',
  },
  {
    _id: 'cm2',
    examId: 'e1',
    userId: 'u3',
    userName: 'Yassine K.',
    text: "Quelqu'un a le corrigé de la partie mathématiques ?",
    createdAt: '2026-11-12T18:45:00.000Z',
  },
  {
    _id: 'cm3',
    examId: 'e2',
    userId: 'u2',
    userName: 'Salma B.',
    text: 'Merci pour le sujet, très utile pour réviser.',
    createdAt: '2026-11-15T14:10:00.000Z',
  },
]

// Quiz generated by AI (fake for now). Linked to an exam by examId.
export const quizzes = [
  {
    _id: 'q1',
    examId: 'e1',
    generatedBy: 'ai',
    questions: [
      {
        _id: 'q1-1',
        question: 'Quelle est la capitale du Maroc ?',
        options: ['Casablanca', 'Rabat', 'Marrakech', 'Fès'],
        answerIndex: 1,
        explanation: 'Rabat est la capitale administrative du Maroc.',
      },
      {
        _id: 'q1-2',
        question: 'Combien font 15 % de 240 ?',
        options: ['24', '30', '36', '48'],
        answerIndex: 2,
        explanation: '240 x 0,15 = 36.',
      },
      {
        _id: 'q1-3',
        question: 'Quel est le synonyme de "rapide" ?',
        options: ['Lent', 'Prompt', 'Faible', 'Calme'],
        answerIndex: 1,
        explanation: '"Prompt" signifie rapide, qui agit sans délai.',
      },
      {
        _id: 'q1-4',
        question: 'Quelle est la solution de 2x + 6 = 14 ?',
        options: ['x = 2', 'x = 3', 'x = 4', 'x = 10'],
        answerIndex: 2,
        explanation: '2x = 8, donc x = 4.',
      },
    ],
  },
]