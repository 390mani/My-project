import React, { useState } from 'react'
import { signupUser } from '../api'
import { useNavigate, Link } from 'react-router-dom'

export default function Signup() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '', firstName: '', lastName: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      const response = await signupUser({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
      })

      setSuccess('Account created successfully. Redirecting...')
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      window.dispatchEvent(new Event('user-updated'))

      setTimeout(() => navigate('/'), 1000)
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-shell flex min-h-[70vh] items-center justify-center">
      <section className="glass-card w-full max-w-xl p-8">
        <h1 className="section-title mb-2 text-center text-3xl">Create Your Account</h1>
        <p className="mb-6 text-center text-sm text-slate-600">Save favorites, track orders, and checkout faster.</p>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {success && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} required placeholder="First name" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
            <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} required placeholder="Last name" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
          </div>
          <input type="text" name="username" value={formData.username} onChange={handleInputChange} required placeholder="Username" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
          <input type="email" name="email" value={formData.email} onChange={handleInputChange} required placeholder="Email" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
          <div className="grid gap-4 sm:grid-cols-2">
            <input type="password" name="password" value={formData.password} onChange={handleInputChange} required minLength="6" placeholder="Password" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} required placeholder="Confirm password" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500" />
          </div>
          <button type="submit" disabled={loading} className="cta-primary w-full disabled:opacity-50">{loading ? 'Creating account...' : 'Create Account'}</button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account? <Link to="/login" className="font-semibold text-rose-700">Login</Link>
        </p>
      </section>
    </div>
  )
}
