import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import AnnonceCard from '../AnnonceCard'

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useNavigate: vi.fn(() => vi.fn()),
  }
})

const annonce = {
  id: 1,
  titre: 'Vélo enfant',
  description: 'Très bon état',
  categorie: 'livres',
  image_url: null,
  latitude: null,
  longitude: null,
  statut: 'disponible',
}

describe('AnnonceCard', () => {
  it('affiche le titre de l annonce', () => {
    render(<AnnonceCard annonce={annonce} />)
    expect(screen.getByText('Vélo enfant')).toBeInTheDocument()
  })

  it('affiche la catégorie', () => {
    render(<AnnonceCard annonce={annonce} />)
    expect(screen.getByText('livres')).toBeInTheDocument()
  })

  it('affiche le texte par défaut quand pas de description', () => {
    render(<AnnonceCard annonce={{ ...annonce, description: null }} />)
    expect(screen.getByText('Aucune description.')).toBeInTheDocument()
  })

  it('affiche "Local" quand pas de position utilisateur', () => {
    render(<AnnonceCard annonce={annonce} />)
    expect(screen.getByText('Local')).toBeInTheDocument()
  })
})