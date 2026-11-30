// "2 filières", "1 concours"
export function plural(count, word, pluralWord = `${word}s`) {
  return `${count} ${count > 1 ? pluralWord : word}`
}

export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}