import React, { useEffect, useMemo, useState } from 'react'
import { addToCart, getProducts } from '../api'
import { useSearchParams } from 'react-router-dom'
import { FaHeart } from 'react-icons/fa'
import ToastMessage from '../components/ToastMessage'

const Products = () => {
  const [searchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const initialCategory = searchParams.get('category') || ''

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('favorites') || '[]'))
  const [sortBy, setSortBy] = useState('new')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
     console.log("response from getproducts");
    setLoading(true)
    setError('')

    getProducts({ q: initialQuery || undefined, category: initialCategory || undefined })
      .then((r) => {
        console.log("response from getproducts",r.data);
        
        setProducts(r.data.products || [])
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load products')
      })
      .finally(() => setLoading(false))
  }, [initialCategory, initialQuery])

  useEffect(() => {
    if (!selectedProduct) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [selectedProduct])

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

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
    setToast({
      type: 'success',
      title: 'Favorites updated',
      message: favorites.includes(p._id) ? 'Product removed from favorites.' : 'Product added to favorites.',
    })
  }

  const handleAddToCart = async (product) => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const res = await addToCart(product._id, 1)
        const count = (res.data?.cart?.items || []).reduce((sum, item) => sum + Number(item.quantity || 1), 0)
        localStorage.setItem('cartCount', String(count))
        window.dispatchEvent(new Event('cart-updated'))
        setToast({ type: 'success', title: 'Cart updated', message: 'Added to cart.' })
      } catch (error) {
        setToast({ type: 'error', title: 'Cart error', message: error.response?.data?.message || 'Unable to add to cart' })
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
    setToast({ type: 'success', title: 'Cart updated', message: 'Added to cart.' })
  }

  const getDiscountedPrice = (product) => {
    const price = Number(product?.price || 0)
    const discount = Number(product?.discount || 0)

    if (!discount) return price

    return Math.max(price - (price * discount) / 100, 0)
  }

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))]

  return (
    <div className="page-shell relative">
      <ToastMessage toast={toast} onClose={() => setToast(null)} />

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
          <article
            key={p._id}
            onClick={() => setSelectedProduct(p)}
            className="glass-card relative cursor-pointer overflow-hidden p-4 transition duration-200 hover:-translate-y-1 hover:shadow-2xl"
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleFavorite(p)
              }}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/80 p-2 text-red-500"
            >
              <FaHeart color={favorites.includes(p._id) ? 'red' : '#cbd5e1'} />
            </button>
            {Number(p.discount) > 0 && (
              <span className="absolute left-3 top-3 z-10 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white">
                {p.discount}% OFF
              </span>
            )}
            {p.image && <img src={p.image} alt={p.name} className="mb-3 h-52 w-full rounded-xl object-cover" />}
            <h2 className="text-lg font-bold">{p.name}</h2>
            <p className="line-clamp-2 text-sm text-slate-600">{p.description}</p>
            <div className="mt-2 text-xs text-slate-500">{p.category || 'Uncategorized'}</div>
            <div className="mt-2 flex items-end gap-2">
              <div className="text-xl font-semibold">₹{getDiscountedPrice(p).toFixed(2)}</div>
              {Number(p.discount) > 0 && (
                <div className="text-sm text-slate-400 line-through">₹{Number(p.price || 0).toFixed(2)}</div>
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleAddToCart(p)
                }}
                className="cta-primary"
              >
                Add to cart
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-md"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="glass-card relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-white/60 p-5 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute right-4 top-4 rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-slate-700"
            >
              Close
            </button>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="relative">
                {Number(selectedProduct.discount) > 0 && (
                  <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white">
                    Save {selectedProduct.discount}%
                  </span>
                )}
                {selectedProduct.image && (
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="h-full max-h-[420px] w-full rounded-2xl object-cover"
                  />
                )}
              </div>

              <div className="flex flex-col justify-center">
                <div className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-rose-500">
                  {selectedProduct.category || 'Featured Product'}
                </div>
                <h2 className="mb-3 text-3xl font-bold">{selectedProduct.name}</h2>
                <p className="mb-5 text-sm leading-7 text-slate-600">{selectedProduct.description || 'No description available for this product yet.'}</p>

                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <div className="text-3xl font-bold text-slate-900">₹{getDiscountedPrice(selectedProduct).toFixed(2)}</div>
                  {Number(selectedProduct.discount) > 0 && (
                    <>
                      <div className="text-lg text-slate-400 line-through">₹{Number(selectedProduct.price || 0).toFixed(2)}</div>
                      <div className="rounded-full bg-rose-100 px-3 py-1 text-sm font-semibold text-rose-700">
                        {selectedProduct.discount}% discount
                      </div>
                    </>
                  )}
                </div>

                <div className="mb-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white/75 p-4">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Stock</div>
                    <div className="mt-2 text-lg font-semibold">{selectedProduct.stock ?? 'Available'}</div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white/75 p-4">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Quick Overview</div>
                    <div className="mt-2 text-lg font-semibold">Tap add to cart to buy now</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleAddToCart(selectedProduct)}
                    className="cta-primary"
                  >
                    Add to cart
                  </button>
                  <button
                    onClick={() => toggleFavorite(selectedProduct)}
                    className="cta-muted"
                  >
                    {favorites.includes(selectedProduct._id) ? 'Remove Favorite' : 'Add Favorite'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products
