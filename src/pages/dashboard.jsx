// src/pages/dashboard.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mesAnnonces, setMesAnnonces] = useState([])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { navigate('/login'); return }
      setUser(user)
      supabase.from('annonces')
        .select('*').eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => setMesAnnonces(data || []))
    })
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Mon espace</h1>
        <button onClick={handleLogout}>Se déconnecter</button>
      </div>
      <p style={{ color: '#666' }}>{user?.email}</p>
      <h2>Mes annonces ({mesAnnonces.length})</h2>
      {mesAnnonces.map(a => (
        <div key={a.id} style={{ border: '1px solid #ddd', padding: '10px', marginBottom: '10px', borderRadius: '8px' }}>
          <strong>{a.titre}</strong> — <span style={{ color: a.statut === 'disponible' ? 'green' : 'gray' }}>{a.statut}</span>
          {a.statut === 'disponible' && (
            <button onClick={async () => {
              await supabase.from('annonces').update({ statut: 'donné' }).eq('id', a.id)
              setMesAnnonces(prev => prev.map(x => x.id === a.id ? {...x, statut: 'donné'} : x))
            }} style={{ marginLeft: '10px', fontSize: '12px' }}>
              Marquer comme donné
            </button>
          )}
        </div>
      ))}
      <button onClick={() => navigate('/publier')} style={{ marginTop: '20px', background: '#1D9E75', color: '#white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
        + Publier une annonce
      </button>
    </div>
  )
}