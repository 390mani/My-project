import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createOrder, getCart, removeFromCart, updateCartItem } from '../api'
import ToastMessage from '../components/ToastMessage'

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL']
const COLOR_OPTIONS = ['Black', 'White', 'Blue', 'Red']

const Cart = () => {
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const setCartCount = (items) => {
    const count = (items || []).reduce((sum, item) => sum + Number(item.quantity || 1), 0)
    localStorage.setItem('cartCount', String(count))
    window.dispatchEvent(new Event('cart-updated'))
  }

  const normalizeItems = (items = []) =>
    items
      .filter((item) => item && (item.productId || item._id))
      .map((item) => ({
        ...item,
        quantity: item.quantity || 1,
        selectedSize: item.selectedSize || 'M',
        selectedColor: item.selectedColor || 'Black',
      }))

  useEffect(() => {
    const loadCart = async () => {
      if (!token) {
        const data = JSON.parse(localStorage.getItem('cart') || '[]')
        const normalized = normalizeItems(data)
        setCart(normalized)
        localStorage.setItem('cart', JSON.stringify(normalized))
        setCartCount(normalized)
        return
      }

      try {
        const res = await getCart()
        const items = normalizeItems(res.data?.cart?.items || [])
        setCart(items)
        setCartCount(items)
      } catch {
        setCart([])
        setCartCount([])
      }
    }

    loadCart()
  }, [token])

  const remove = (id) => {
    if (!token) {
      const next = cart.filter((i) => i._id !== id)
      setCart(next)
      localStorage.setItem('cart', JSON.stringify(next))
      setCartCount(next)
      return
    }

    removeFromCart(id)
      .then((res) => {
        const items = normalizeItems(res.data?.cart?.items || [])
        setCart(items)
        setCartCount(items)
        setToast({ type: 'success', title: 'Cart updated', message: 'Item removed from cart.' })
      })
      .catch((err) => setToast({ type: 'error', title: 'Cart error', message: err.response?.data?.message || 'Error removing item' }))
  }

  const updateQuantity = async (id, quantity) => {
    const nextQuantity = Math.max(1, quantity)

    if (!token) {
      const next = cart.map((item) => (item._id === id ? { ...item, quantity: nextQuantity } : item))
      setCart(next)
      localStorage.setItem('cart', JSON.stringify(next))
      setCartCount(next)
      return
    }

    try {
      const res = await updateCartItem(id, nextQuantity)
      const items = normalizeItems(res.data?.cart?.items || [])
      setCart(items)
      setCartCount(items)
    } catch (err) {
      setToast({ type: 'error', title: 'Cart error', message: err.response?.data?.message || 'Unable to update quantity' })
    }
  }

  const updateOption = (id, field, value) => {
    const next = cart.map((item) => (item._id === id ? { ...item, [field]: value } : item))
    setCart(next)
    if (!token) {
      localStorage.setItem('cart', JSON.stringify(next))
      window.dispatchEvent(new Event('cart-updated'))
    }
  }

  const subtotal = cart.reduce((sum, p) => {
    const product = p.productId || p
    const price = p.price ?? product?.price ?? 0
    const quantity = p.quantity ?? 1
    return sum + Number(price) * Number(quantity)
  }, 0)
  const shipping = subtotal > 999 ? 0 : 49
  const tax = subtotal * 0.1
  const grandTotal = subtotal + tax + shipping

  const checkout = async () => {
    if (!token) return navigate('/login')

    try {
      setLoading(true)
      await createOrder({
        paymentMethod,
        shippingAddress: {
          street: 'Default Address',
          city: 'Unknown',
          state: 'Unknown',
          zipCode: '000000',
          country: 'India',
        },
      })
      setToast({ type: 'success', title: 'Order placed', message: 'Your order was placed successfully.' })
      setCart([])
      localStorage.setItem('cart', JSON.stringify([]))
      setCartCount([])
      navigate('/orders')
    } catch (err) {
      setToast({ type: 'error', title: 'Checkout error', message: err.response?.data?.message || 'Error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-shell">
      <ToastMessage toast={toast} onClose={() => setToast(null)} />
      <h1 className="section-title mb-6">Your Cart</h1>

      {cart.length === 0 && (
        <div className="glass-card p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">Your cart is empty</h2>
          <p className="mb-4 text-sm text-slate-600">Add products and come back here to complete checkout.</p>
          <button onClick={() => navigate('/product')} className="cta-primary">Browse Products</button>
        </div>
      )}

      {cart.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="space-y-3 lg:col-span-2">
            {cart.map((p) => {
              const product = p.productId || p
              const id = product?._id
              const name = product?.name
              const image = product?.image
              const price = p.price ?? product?.price ?? 0
              const quantity = p.quantity ?? 1

              if (!id) return null

              return (
                <article key={id} className="glass-card flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3">
                    {image && <img src={image} alt={name} className="h-20 w-20 rounded-lg object-cover" />}
                    <div>
                      <h3 className="font-semibold">{name}</h3>
                      <p className="text-sm text-slate-600">${price} each</p>

                      <div className="mt-2 flex items-center gap-2">
                        <button onClick={() => updateQuantity(id, quantity - 1)} className="rounded border border-slate-300 px-2">-</button>
                        <span className="min-w-6 text-center text-sm">{quantity}</span>
                        <button onClick={() => updateQuantity(id, quantity + 1)} className="rounded border border-slate-300 px-2">+</button>
                      </div>

                      <div className="mt-2 flex gap-2">
                        <select value={p.selectedSize || 'M'} onChange={(e) => updateOption(id, 'selectedSize', e.target.value)} className="rounded border border-slate-300 px-2 py-1 text-sm">
                          {SIZE_OPTIONS.map((size) => (
                            <option key={size} value={size}>{size}</option>
                          ))}
                        </select>
                        <select value={p.selectedColor || 'Black'} onChange={(e) => updateOption(id, 'selectedColor', e.target.value)} className="rounded border border-slate-300 px-2 py-1 text-sm">
                          {COLOR_OPTIONS.map((color) => (
                            <option key={color} value={color}>{color}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 md:block md:text-right">
                    <p className="font-semibold">${(Number(price) * Number(quantity)).toFixed(2)}</p>
                    <button onClick={() => remove(id)} className="text-sm text-red-600 hover:underline">Remove</button>
                  </div>
                </article>
              )
            })}
          </section>

          <aside className="glass-card h-fit p-5">
            <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Tax (10%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
              <hr className="my-2 border-slate-200" />
              <div className="flex justify-between text-base font-semibold"><span>Total</span><span>${grandTotal.toFixed(2)}</span></div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-sm font-medium">Payment method</p>
              <label className="mr-3 text-sm"><input type="radio" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} /> Card</label>
              <label className="text-sm"><input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} /> Cash on delivery</label>
            </div>

            <button disabled={loading} onClick={checkout} className="cta-primary mt-4 w-full disabled:opacity-50">
              {loading ? 'Placing Order...' : 'Checkout'}
            </button>
          </aside>
        </div>
      )}
    </div>
  )
}

export default Cart
