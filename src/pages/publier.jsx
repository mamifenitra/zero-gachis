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
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-800 mb-8 transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Retour
        </button>

        <div className="mb-8">
          <h1 className="text-2xl text-stone-900 mb-1" style={{fontFamily: 'var(--font-display)', fontWeight: 400}}>Publier une annonce</h1>
          <p className="text-sm text-stone-500">Donnez une seconde vie à vos objets, gratuitement.</p>
        </div>

        {error && <div className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photo */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">
              Photo <span className="text-stone-400 font-normal">(optionnel)</span>
            </label>
            <label className={`flex flex-col items-center justify-center cursor-pointer border-2 border-dashed rounded-xl transition-all duration-200 ${
              preview ? 'border-green-300 bg-green-50' : 'border-stone-300 bg-white hover:border-green-400 hover:bg-green-50'
            }`}>
              {preview
                ? <>
                    <img src={preview} alt="aperçu" className="w-full rounded-xl max-h-64 object-cover" />
                    <span className="text-xs text-stone-500 py-2">Cliquer pour changer</span>
                  </>
                : <div className="py-10 flex flex-col items-center gap-3">
                    <div className="w-12 h-12 bg-stone-100 rounded-lg flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-stone-400">
                        <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>
                      </svg>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-stone-600 font-medium">Cliquer pour ajouter une photo</p>
                      <p className="text-xs text-stone-400 mt-0.5">JPG, PNG — max 5 MB</p>
                    </div>
                  </div>
              }
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          </div>

          {/* Titre */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Titre <span className="text-red-500">*</span></label>
            <input
              name="titre" value={form.titre} onChange={handleChange}
              placeholder="Ex : Vélo enfant 6-8 ans, très bon état" required
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
            />
          </div>

          {/* Catégorie */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Catégorie</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button type="button" key={cat} onClick={() => setForm({ ...form, categorie: cat })}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    form.categorie === cat ? 'bg-stone-900 text-white' : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400 hover:text-stone-900'
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Description</label>
            <textarea
              name="description" value={form.description} onChange={handleChange}
              placeholder="État, dimensions, remarques particulières… Soyez précis pour attirer plus de monde."
              rows={5}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all resize-none"
            />
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm py-3 rounded-lg transition-all"
          >
            {loading ? 'Publication en cours…' : 'Publier gratuitement'}
          </button>
        </form>
      </div>
    </div>
  )
}