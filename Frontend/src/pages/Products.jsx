import React, { useEffect, useMemo, useState } from 'react'
import { addToCart, getProducts } from '../api'
import { useSearchParams } from 'react-router-dom'
import { FaHeart } from 'react-icons/fa'

const Products = () => {
  const [searchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const initialCategory = searchParams.get('category') || ''

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('favorites') || '[]'))
  const [sortBy, setSortBy] = useState('new')

  useEffect(() => {
    setLoading(true)
    setError('')

    getProducts({ q: initialQuery || undefined, category: initialCategory || undefined })
      .then((r) => {
        setProducts(r.data.products || [])
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load products')
      })
      .finally(() => setLoading(false))
  }, [initialCategory, initialQuery])

  const sortedProducts = useMemo(() => {
    const list = [...products]
    if (sortBy === 'low') list.sort((a, b) => (a.price || 0) - (b.price || 0))
    if (sortBy === 'high') list.sort((a, b) => (b.price || 0) - (a.price || 0))
    if (sortBy === 'name') list.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    return list
  }, [products, sortBy])

  const toggleFavorite = (p) => {
    const next = favorites.includes(p._id) ? favorites.filter((id) => id !== p._id) : [...favorites, p._id]
    setFavorites(next)
    localStorage.setItem('favorites', JSON.stringify(next))
    window.dispatchEvent(new Event('favorites-updated'))
  }

  const handleAddToCart = async (product) => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const res = await addToCart(product._id, 1)
        const count = (res.data?.cart?.items || []).reduce((sum, item) => sum + Number(item.quantity || 1), 0)
        localStorage.setItem('cartCount', String(count))
        window.dispatchEvent(new Event('cart-updated'))
        alert('Added to cart')
      } catch (error) {
        alert(error.response?.data?.message || 'Unable to add to cart')
      }
      return
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const existingIndex = cart.findIndex((item) => item._id === product._id)
    if (existingIndex >= 0) {
      const existing = cart[existingIndex]
      cart[existingIndex] = { ...existing, quantity: (existing.quantity || 1) + 1 }
    } else {
      cart.push({ ...product, quantity: 1, selectedSize: 'M', selectedColor: 'Black' })
    }

    localStorage.setItem('cart', JSON.stringify(cart))
    const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)
    localStorage.setItem('cartCount', String(count))
    window.dispatchEvent(new Event('cart-updated'))
    alert('Added to cart')
  }

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))]

  return (
    <div className="page-shell">
      <section className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="section-title">Product Collection</h1>
          <p className="text-sm text-slate-600">Explore fresh anime-inspired streetwear and daily essentials.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm">
            <option value="new">Newest</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name</option>
          </select>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mb-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <span key={cat} className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700">{cat}</span>
          ))}
        </section>
      )}

      {loading && <div className="glass-card p-6 text-sm">Loading products...</div>}
      {error && <div className="glass-card border-red-200 p-6 text-sm text-red-700">{error}</div>}

      {!loading && !error && sortedProducts.length === 0 && (
        <div className="glass-card p-6">
          <h2 className="mb-2 text-lg font-semibold">No products found</h2>
          <p className="text-sm text-slate-600">Try a different search or remove category filters.</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {sortedProducts.map((p) => (
          <article key={p._id} className="glass-card relative overflow-hidden p-4">
            <button onClick={() => toggleFavorite(p)} className="absolute right-3 top-3 rounded-full bg-white/80 p-2 text-red-500">
              <FaHeart color={favorites.includes(p._id) ? 'red' : '#cbd5e1'} />
            </button>
            {p.image && <img src={p.image} alt={p.name} className="mb-3 h-52 w-full rounded-xl object-cover" />}
            <h2 className="text-lg font-bold">{p.name}</h2>
            <p className="line-clamp-2 text-sm text-slate-600">{p.description}</p>
            <div className="mt-2 text-xs text-slate-500">{p.category || 'Uncategorized'}</div>
            <div className="mt-1 text-xl font-semibold">${p.price}</div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => handleAddToCart(p)} className="cta-primary">Add to cart</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export default Products
