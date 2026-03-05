import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProducts } from '../api'

const Favorites = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem('favorites') || '[]')
    if (!favs.length) {
      setProducts([])
      setLoading(false)
      return
    }

    getProducts()
      .then((r) => {
        const all = r.data.products || []
        setProducts(all.filter((p) => favs.includes(p._id)))
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  const removeFavorite = (id) => {
    const favs = JSON.parse(localStorage.getItem('favorites') || '[]').filter((item) => item !== id)
    localStorage.setItem('favorites', JSON.stringify(favs))
    setProducts((prev) => prev.filter((p) => p._id !== id))
    window.dispatchEvent(new Event('favorites-updated'))
  }

  return (
    <div className="page-shell">
      <section className="mb-6 flex items-center justify-between">
        <h1 className="section-title">Favorite Picks</h1>
        <button onClick={() => navigate('/product')} className="cta-muted">Explore More</button>
      </section>

      {loading && <div className="glass-card p-6">Loading favorites...</div>}

      {!loading && products.length === 0 && (
        <div className="glass-card p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">No favorites yet</h2>
          <p className="mb-4 text-sm text-slate-600">Tap the heart icon on products you love.</p>
          <button onClick={() => navigate('/product')} className="cta-primary">Browse Products</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {products.map((p) => (
          <article key={p._id} className="glass-card overflow-hidden p-4">
            {p.image && <img src={p.image} alt={p.name} className="mb-3 h-52 w-full rounded-xl object-cover" />}
            <h2 className="text-lg font-bold">{p.name}</h2>
            <p className="text-sm text-slate-600">{p.description}</p>
            <div className="mt-2 text-lg font-semibold">${p.price}</div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => navigate('/product')} className="cta-muted">View Similar</button>
              <button onClick={() => removeFavorite(p._id)} className="cta-primary">Remove</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export default Favorites
