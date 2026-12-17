import { describe, it, expect } from 'vitest'
import { distanceKm } from '../distance'

describe('distanceKm', () => {
  it('retourne null si une latitude est manquante', () => {
    expect(distanceKm(null, 2, 3, 4)).toBe(null)
    expect(distanceKm(1, 2, null, 4)).toBe(null)
  })

  it('retourne 0 pour les mêmes coordonnées', () => {
    expect(distanceKm(48.8566, 2.3522, 48.8566, 2.3522)).toBe(0)
  })

  it('calcule une distance positive entre deux points différents', () => {
    const d = distanceKm(48.8566, 2.3522, 51.5074, -0.1278)
    expect(d).toBeGreaterThan(0)
    expect(d).toBeLessThan(1000)
  })
})