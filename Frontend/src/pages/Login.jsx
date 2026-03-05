import React, { useState } from 'react'
import { loginUser } from '../api'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await loginUser(formData)
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      window.dispatchEvent(new Event('user-updated'))
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-shell flex min-h-[70vh] items-center justify-center">
      <section className="glass-card w-full max-w-md p-8">
        <h1 className="section-title mb-2 text-center text-3xl">Welcome Back</h1>
        <p className="mb-6 text-center text-sm text-slate-600">Login to track orders and manage your cart.</p>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" name="email" value={formData.email} onChange={handleInputChange} required placeholder="Email" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
          <input type="password" name="password" value={formData.password} onChange={handleInputChange} required placeholder="Password" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
          <button type="submit" disabled={loading} className="cta-primary w-full disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          No account? <Link to="/register" className="font-semibold text-rose-700">Create one</Link>
        </p>
      </section>
    </div>
  )
}
