export const CATEGORIES = ['livres', 'vêtements', 'meubles', 'électronique', 'jouets', 'autre']

export const CATEGORIES_WITH_ALL = ['Tout', ...CATEGORIES]

export const CAT_ICONS = {
  livres: '📚',
  vêtements: '👕',
  meubles: '🛋️',
  électronique: '💻',
  jouets: '🧸',
  autre: '📦',
}

export const STATUT = {
  DISPONIBLE: 'disponible',
  DONNE: 'donné',
}

export const STATUT_CONFIG = {
  disponible: { variant: 'success', label: 'Disponible' },
  donné: { variant: 'gray', label: 'Donné' },
}

export function isAvailable(statut) {
  return statut === STATUT.DISPONIBLE
}

export function formatCategory(cat) {
  return cat.charAt(0).toUpperCase() + cat.slice(1)
}
