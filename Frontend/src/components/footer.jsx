import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaInstagram } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { GrMapLocation } from 'react-icons/gr'
import { FiArrowRight } from 'react-icons/fi'
import { subscribeNewsletter } from '../api'
import ToastMessage from './ToastMessage'

const FooterSection = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const handleSubscribe = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await subscribeNewsletter({ email })
      setToast({ type: 'success', title: 'Subscribed', message: res.data?.message || 'Subscribed successfully.' })
      setEmail('')
    } catch (err) {
      setToast({ type: 'error', title: 'Subscription failed', message: err.response?.data?.message || 'Unable to subscribe right now.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <footer
      className="mt-10 border-t border-slate-200 bg-cover bg-center bg-no-repeat text-slate-100"
      style={{ backgroundImage: "linear-gradient(rgba(2, 6, 23, 0.92), rgba(2, 6, 23, 0.92)), url('/frem-1.png')" }}
    >
      <ToastMessage toast={toast} onClose={() => setToast(null)} />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <img src="/Logo.png" alt="Anime World" className="mb-4 h-12 w-auto" />
          <p className="max-w-md text-sm text-slate-300">
            Anime-inspired fashion for fans who want comfort, style, and original design in every drop.
          </p>
          <div className="mt-5 flex gap-3">
            <button className="rounded-full border border-slate-600 p-2 hover:border-slate-400"><FaInstagram size={18} /></button>
            <button className="rounded-full border border-slate-600 p-2 hover:border-slate-400"><FaXTwitter size={18} /></button>
            <button className="rounded-full border border-slate-600 p-2 hover:border-slate-400"><GrMapLocation size={18} /></button>
          </div>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Quick Links</h3>
          <div className="space-y-2 text-sm text-slate-300">
            <p><Link to="/product" className="hover:text-white">Shop All</Link></p>
            <p><Link to="/favorites" className="hover:text-white">Favorites</Link></p>
            <p><Link to="/orders" className="hover:text-white">My Orders</Link></p>
            <p><Link to="/contact" className="hover:text-white">Contact</Link></p>
          </div>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Newsletter</h3>
          <p className="text-sm text-slate-300">Weekly updates on new arrivals and exclusive deals.</p>
          <form onSubmit={handleSubscribe} className="mt-4 flex items-center rounded-full border border-slate-600 px-3 py-1">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="w-full bg-transparent py-1 text-sm outline-none"
            />
            <button type="submit" disabled={loading} className="text-slate-200 disabled:opacity-50">
              <FiArrowRight size={18} />
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        <p>� 2026 Anime World. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default FooterSection
