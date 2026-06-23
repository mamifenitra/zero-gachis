import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { uploadImage, validateImage } from '../utils/uploadImage'
import { CATEGORIES, formatCategory, STATUT } from '../constants'
import Header from '../components/Header'
import Button from '../components/Button'
import Input from '../components/Input'

export default function Publier() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [form, setForm] = useState({ titre: '', description: '', categorie: 'livres' })
  const [error, setError] = useState('')

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      validateImage(file)
      setError('')
      setImageFile(file)
      setPreview(URL.createObjectURL(file))
    } catch (err) {
      setError(err.message)
      e.target.value = ''
    }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) {
      setError('Le titre est obligatoire.')
      return
    }
    setError('')
    setLoading(true)

    try {
      let image_url = null
      if (imageFile) image_url = await uploadImage(imageFile)

      let latitude = null
      let longitude = null
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 }),
        )
        latitude = pos.coords.latitude
        longitude = pos.coords.longitude
      } catch {
        /* géoloc refusée */
      }

      const { error: insertError } = await supabase.from('annonces').insert({
        titre: form.titre.trim(),
        description: form.description.trim(),
        categorie: form.categorie,
        image_url,
        statut: STATUT.DISPONIBLE,
        user_id: user.id,
        latitude,
        longitude,
      })

      if (insertError) throw insertError
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="publier-layout">
      <Header />
      <div className="publier-container">
        <button type="button" onClick={() => navigate(-1)} className="back-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Retour
        </button>

        <div className="publier-header">
          <h1 className="publier-title">Publier une annonce</h1>
          <p className="publier-subtitle">Donnez une seconde vie à vos objets, gratuitement.</p>
        </div>

        {error && <div className="alert-box alert-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="form-group form-spaced">
          <div className="photo-upload-container">
            <label className="input-label">
              Photo <span className="text-muted">(optionnel)</span>
            </label>
            <label className={`photo-upload-label ${preview ? 'has-preview' : ''}`}>
              {preview
                ? <>
                    <img src={preview} alt="Aperçu" className="photo-upload-preview" />
                    <span className="photo-upload-change-text">Cliquer pour changer</span>
                  </>
                : <div className="photo-upload-placeholder">
                    <div className="photo-upload-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>
                      </svg>
                    </div>
                    <div className="photo-upload-text-group">
                      <p className="photo-upload-text">Cliquer pour ajouter une photo</p>
                      <p className="photo-upload-subtext">JPG, PNG, WebP — max 5 Mo</p>
                    </div>
                  </div>
              }
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageChange} className="sr-only" />
            </label>
          </div>

          <Input
            label={<>Titre <span className="text-required">*</span></>}
            name="titre"
            value={form.titre}
            onChange={handleChange}
            placeholder="Ex : Vélo enfant 6-8 ans, très bon état"
            required
          />

          <div className="category-selector-wrapper">
            <label className="category-selector-label">Catégorie</label>
            <div className="category-selector-pills">
              {CATEGORIES.map(cat => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setForm({ ...form, categorie: cat })}
                  className={`category-pill ${form.categorie === cat ? 'active' : ''}`}
                >
                  {formatCategory(cat)}
                </button>
              ))}
            </div>
          </div>

          <div className="input-wrapper">
            <label className="input-label" htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="État, dimensions, remarques particulières… Soyez précis pour attirer plus de monde."
              rows={5}
              className="input-element textarea-element"
            />
          </div>

          <Button type="submit" disabled={loading} size="lg" className="btn-full">
            {loading ? 'Publication en cours…' : 'Publier gratuitement'}
          </Button>
        </form>
      </div>
    </div>
  )
}
