import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Button from '../Button'

describe('Button', () => {
  it('affiche le texte passé en children', () => {
    render(<Button>Cliquer ici</Button>)
    expect(screen.getByRole('button', { name: 'Cliquer ici' })).toBeInTheDocument()
  })

  it('applique la variante primary par défaut', () => {
    render(<Button>Test</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn-primary')
  })

  it('applique la variante demandée', () => {
    render(<Button variant="danger">Supprimer</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn-danger')
  })

  it('applique la taille demandée', () => {
    render(<Button size="lg">Grand</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn-lg')
  })

  it('transmet les props supplémentaires', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Action</Button>)
    screen.getByRole('button').click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})