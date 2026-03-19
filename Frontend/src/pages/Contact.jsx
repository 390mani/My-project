import React, { useEffect, useState } from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'
import { submitContactMessage } from '../api'
import ToastMessage from '../components/ToastMessage'

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await submitContactMessage(formData)
      setToast({ type: 'success', title: 'Message sent', message: res.data?.message || 'Message sent successfully.' })
      setFormData({ name: '', email: '', message: '' })
    } catch (err) {
      setToast({ type: 'error', title: 'Send failed', message: err.response?.data?.message || 'Unable to send message right now.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-shell">
      <ToastMessage toast={toast} onClose={() => setToast(null)} />

      <section className="mb-6">
        <h1 className="section-title">Contact Us</h1>
        <p className="text-sm text-slate-600">Questions on products, shipping, or collaboration? Reach out any time.</p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="glass-card p-6">
          <h2 className="mb-4 text-xl font-semibold">Send a Message</h2>
          <form className="space-y-4" onSubmit={onSubmit}>
            <input
              type="text"
              required
              placeholder="Full name"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            />
            <textarea
              required
              rows="5"
              placeholder="Write your message"
              value={formData.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            ></textarea>
            <button type="submit" disabled={loading} className="cta-primary disabled:opacity-50">
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </section>

        <section className="space-y-4">
          <div className="glass-card flex items-start gap-3 p-5"><Mail className="mt-1 h-5 w-5" /><div><h3 className="font-semibold">Email</h3><p className="text-sm text-slate-600">support@animeworld.com</p></div></div>
          <div className="glass-card flex items-start gap-3 p-5"><Phone className="mt-1 h-5 w-5" /><div><h3 className="font-semibold">Phone</h3><p className="text-sm text-slate-600">+91 9345148232</p></div></div>
          <div className="glass-card flex items-start gap-3 p-5"><MapPin className="mt-1 h-5 w-5" /><div><h3 className="font-semibold">Location</h3><p className="text-sm text-slate-600">Dharmapuri, Tamil Nadu, India</p></div></div>
          <div className="glass-card p-5"><h3 className="mb-2 font-semibold">Business Hours</h3><p className="text-sm text-slate-600">Mon-Fri: 10:00 AM - 7:00 PM</p><p className="text-sm text-slate-600">Sat: 11:00 AM - 5:00 PM</p><p className="text-sm text-slate-600">Sun: Closed</p></div>
        </section>
      </div>
    </div>
  )
}
