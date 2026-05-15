import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'

export default function Home() {
  const [annonces, setAnnonces] = useState([])

  useEffect(() => {
    getAnnonces()
  }, [])

  async function getAnnonces() {
    const { data } = await supabase
      .from('annonces')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) setAnnonces(data)
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Objets à donner</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
        {annonces.map(annonce => (
          <div key={annonce.id} style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '8px' }}>
            {annonce.image_url && <img src={annonce.image_url} alt={annonce.titre} style={{ width: '100%' }} />}
            <h3>{annonce.titre}</h3>
            <p>{annonce.description}</p>
            <small>{annonce.categorie} - {annonce.statut}</small>
          </div>
        ))}
      </div>
    </div>
  )
}
