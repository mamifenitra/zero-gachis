import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { uploadImage } from '../utils/uploadImage'

const CATEGORIES = ['livres', 'vêtements', 'meubles', 'électronique', 'jouets', 'autre']

export default function Publier() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [form, setForm] = useState({
    titre: '',
    description: '',
    categorie: 'livres',
  })

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) return alert('Le titre est obligatoire.')

    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate('/login'); return }

      let image_url = null
      if (imageFile) {
        image_url = await uploadImage(imageFile)
      }

      // Récupérer la position GPS de l'utilisateur
      let latitude = null, longitude = null
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
        )
        latitude = pos.coords.latitude
        longitude = pos.coords.longitude
      } catch {
        // Géolocalisation refusée — on continue sans
      }

      const { error } = await supabase.from('annonces').insert({
        titre: form.titre,
        description: form.description,
        categorie: form.categorie,
        image_url,
        statut: 'disponible',
        user_id: user.id,
        latitude,
        longitude,
      })

      if (error) throw error
      navigate('/')
    } catch (err) {
      alert('Erreur : ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '480px', margin: '40px auto', padding: '20px' }}>
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', marginBottom: '16px', fontSize: '14px' }}>
        ← Retour
      </button>
      <h1 style={{ marginBottom: '24px' }}>Publier une annonce</h1>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Upload photo */}
        <div>
          <label style={{ fontSize: '13px', color: '#666', display: 'block', marginBottom: '6px' }}>Photo</label>
          <label style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            border: '2px dashed #ccc', borderRadius: '10px', padding: '20px',
            cursor: 'pointer', background: preview ? 'none' : '#fafafa', overflow: 'hidden'
          }}>
            {preview
              ? <img src={preview} alt="aperçu" style={{ width: '100%', borderRadius: '8px', maxHeight: '200px', objectFit: 'cover' }} />
              : <><span style={{ fontSize: '28px' }}>📷</span><span style={{ fontSize: '13px', color: '#888', marginTop: '6px' }}>Cliquer pour ajouter une photo</span></>
            }
            <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
          </label>
        </div>

        {/* Titre */}
        <div>
          <label style={{ fontSize: '13px', color: '#666', display: 'block', marginBottom: '6px' }}>Titre *</label>
          <input
            name="titre"
            value={form.titre}
            onChange={handleChange}
            placeholder="Ex : Vélo enfant 6-8 ans"
            required
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' }}
          />
        </div>

        {/* Catégorie */}
        <div>
          <label style={{ fontSize: '13px', color: '#666', display: 'block', marginBottom: '6px' }}>Catégorie</label>
          <select
            name="categorie"
            value={form.categorie}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', background: '#fff', boxSizing: 'border-box' }}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>

        {/* Description */}
        <div>
          <label style={{ fontSize: '13px', color: '#666', display: 'block', marginBottom: '6px' }}>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="État, taille, remarques particulières..."
            rows={4}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', resize: 'vertical', boxSizing: 'border-box' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ background: '#1D9E75', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontSize: '15px', fontWeight: '500', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Publication...' : 'Publier gratuitement'}
        </button>
      </form>
    </div>
  )
}