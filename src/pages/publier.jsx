import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { uploadImage } from '../utils/uploadImage'
import Header from '../components/Header'

const CATEGORIES = ['livres', 'vêtements', 'meubles', 'électronique', 'jouets', 'autre']

export default function Publier() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [user, setUser] = useState(null)
  const [form, setForm] = useState({ titre: '', description: '', categorie: 'livres' })
  const [error, setError] = useState('')

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { setError('Le titre est obligatoire.'); return }
    setError('')
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate('/login'); return }

      let image_url = null
      if (imageFile) image_url = await uploadImage(imageFile)

      let latitude = null, longitude = null
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
        )
        latitude = pos.coords.latitude
        longitude = pos.coords.longitude
      } catch { /* géoloc refusée */ }

      const { error } = await supabase.from('annonces').insert({
        titre: form.titre, description: form.description, categorie: form.categorie,
        image_url, statut: 'disponible', user_id: user.id, latitude, longitude,
      })
      if (error) throw error
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="publier-layout">
      <Header user={user} />
      <div className="publier-container">
        <button onClick={() => navigate(-1)} className="back-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Retour
        </button>

        <div className="publier-header">
          <h1 className="publier-title">Publier une annonce</h1>
          <p className="publier-subtitle">Donnez une seconde vie à vos objets, gratuitement.</p>
        </div>

        {error && <div className="alert-box alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-group" style={{ gap: '1.5rem' }}>
          {/* Photo */}
          <div className="photo-upload-container">
            <label className="input-label">
              Photo <span style={{ color: 'var(--stone-400)', fontWeight: 'normal' }}>(optionnel)</span>
            </label>
            <label className={`photo-upload-label ${preview ? 'has-preview' : ''}`}>
              {preview
                ? <>
                    <img src={preview} alt="aperçu" className="photo-upload-preview" />
                    <span className="photo-upload-change-text">Cliquer pour changer</span>
                  </>
                : <div className="photo-upload-placeholder">
                    <div className="photo-upload-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>
                      </svg>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p className="photo-upload-text">Cliquer pour ajouter une photo</p>
                      <p className="photo-upload-subtext">JPG, PNG — max 5 MB</p>
                    </div>
                  </div>
              }
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" style={{ display: 'none' }} />
            </label>
          </div>

          {/* Titre */}
          <div className="input-wrapper">
            <label className="input-label">Titre <span style={{ color: 'var(--red-600)' }}>*</span></label>
            <input
              name="titre" value={form.titre} onChange={handleChange}
              placeholder="Ex : Vélo enfant 6-8 ans, très bon état" required
              className="input-element"
            />
          </div>

          {/* Catégorie */}
          <div className="category-selector-wrapper">
            <label className="category-selector-label">Catégorie</label>
            <div className="category-selector-pills">
              {CATEGORIES.map(cat => (
                <button type="button" key={cat} onClick={() => setForm({ ...form, categorie: cat })}
                  className={`category-pill ${form.categorie === cat ? 'active' : ''}`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="input-wrapper">
            <label className="input-label">Description</label>
            <textarea
              name="description" value={form.description} onChange={handleChange}
              placeholder="État, dimensions, remarques particulières… Soyez précis pour attirer plus de monde."
              rows={5}
              className="input-element textarea-element"
            />
          </div>

          <button type="submit" disabled={loading}
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
          >
            {loading ? 'Publication en cours…' : 'Publier gratuitement'}
          </button>
        </form>
      </div>
    </div>
  )
}