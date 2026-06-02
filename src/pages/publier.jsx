import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { uploadImage } from '../utils/uploadImage'
import Header from '../components/Header'
import Input from '../components/Input'
import Button from '../components/Button'
import Card from '../components/Card'

const CATEGORIES = ['livres', 'vêtements', 'meubles', 'électronique', 'jouets', 'autre']

export default function Publier() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [user, setUser] = useState(null)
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
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50">
      <Header user={user} />
      
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back button */}
        <button 
          onClick={() => navigate(-1)} 
          className="text-primary-600 hover:text-primary-700 mb-8 font-bold flex items-center gap-2 text-lg transition hover:scale-110"
        >
          ← Retour
        </button>

        {/* Form Card */}
        <Card className="p-10 shadow-2xl border-2 border-gray-100">
          <h1 className="text-5xl font-black text-gray-800 mb-12 flex items-center gap-3">
            🌱 Publier une annonce
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-8">

            {/* Upload photo */}
            <div>
              <label className="block text-lg font-black text-gray-800 mb-4">📷 Photo (optionnel)</label>
              <label className={`
                flex flex-col items-center justify-center
                border-4 border-dashed rounded-2xl p-12
                cursor-pointer transition duration-300
                ${preview 
                  ? 'border-primary-500 bg-primary-50' 
                  : 'border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100 hover:border-primary-500 hover:bg-primary-50'
                }
              `}>
                {preview
                  ? <img src={preview} alt="aperçu" className="w-full rounded-xl max-h-80 object-cover shadow-lg" />
                  : <>
                    <span className="text-6xl mb-4">📷</span>
                    <span className="text-xl font-bold text-gray-700">Cliquer pour ajouter une photo</span>
                    <span className="text-sm text-gray-500 mt-2">JPG, PNG (max 5MB)</span>
                    </>
                }
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            </div>

            {/* Titre */}
            <Input
              label="✏️ Titre *"
              name="titre"
              value={form.titre}
              onChange={handleChange}
              placeholder="Ex : Vélo enfant 6-8 ans en très bon état"
              required
              className="text-lg p-4 font-semibold"
            />

            {/* Catégorie */}
            <div>
              <label className="block text-lg font-black text-gray-800 mb-4">🏷️ Catégorie</label>
              <select
                name="categorie"
                value={form.categorie}
                onChange={handleChange}
                className="w-full px-6 py-4 text-lg font-bold border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-primary-500 focus:border-transparent outline-none transition bg-white hover:border-primary-400"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-lg font-black text-gray-800 mb-4">📝 Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="État, taille, remarques particulières... Soyez descriptif !"
                rows={6}
                className="w-full px-6 py-4 text-lg font-semibold border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none hover:border-primary-400"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              size="lg"
              className="w-full font-black text-xl py-4 mt-4"
            >
              {loading ? '⏳ Publication en cours...' : '🌱 Publier gratuitement'}
            </Button>
          </form>

          <div className="mt-10 p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
            <p className="text-sm font-bold text-blue-900">
              💡 Conseil : Décrivez bien votre objet pour attirer plus de monde !
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}