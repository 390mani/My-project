import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cancelOrder, getUserOrders } from '../api'
import ToastMessage from '../components/ToastMessage'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }

    const loadOrders = async () => {
      try {
        const res = await getUserOrders()
        setOrders(res.data?.orders || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load orders')
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [navigate])

  const onCancelOrder = async (id) => {
    try {
      await cancelOrder(id)
      setOrders((prev) => prev.map((order) => (order._id === id ? { ...order, status: 'cancelled' } : order)))
      setToast({ type: 'success', title: 'Order updated', message: 'Order cancelled successfully.' })
    } catch (err) {
      setToast({ type: 'error', title: 'Order error', message: err.response?.data?.message || 'Unable to cancel order' })
    }
  }

  const orderStats = useMemo(() => {
    const total = orders.length
    const active = orders.filter((o) => ['pending', 'processing', 'shipped'].includes(o.status)).length
    const delivered = orders.filter((o) => o.status === 'delivered').length
    return { total, active, delivered }
  }, [orders])

  if (loading) return <div className="page-shell"><div className="glass-card p-6">Loading orders...</div></div>
  if (error) return <div className="page-shell"><div className="glass-card border-red-200 p-6 text-red-700">{error}</div></div>

  return (
    <div className="page-shell">
      <ToastMessage toast={toast} onClose={() => setToast(null)} />
      <section className="mb-6">
        <h1 className="section-title">My Orders</h1>
      </section>

      <section className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="glass-card p-4"><p className="text-sm text-slate-500">Total Orders</p><p className="text-2xl font-bold">{orderStats.total}</p></div>
        <div className="glass-card p-4"><p className="text-sm text-slate-500">In Progress</p><p className="text-2xl font-bold">{orderStats.active}</p></div>
        <div className="glass-card p-4"><p className="text-sm text-slate-500">Delivered</p><p className="text-2xl font-bold">{orderStats.delivered}</p></div>
      </section>

      {orders.length === 0 && (
        <div className="glass-card p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">No orders yet</h2>
          <p className="mb-4 text-sm text-slate-600">Start shopping to see your order history here.</p>
          <button onClick={() => navigate('/product')} className="cta-primary">Shop Now</button>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order._id} className="glass-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold">Order #{order._id.slice(-8).toUpperCase()}</div>
                <div className="text-sm text-slate-600">{new Date(order.createdAt).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">${Number(order.totalAmount || 0).toFixed(2)}</div>
                <div className="text-xs uppercase tracking-wide text-slate-500">{order.status}</div>
              </div>
            </div>

            <div className="space-y-2">
              {(order.items || []).map((item, index) => (
                <div key={`${item.productId}-${index}`} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 p-2">
                  <div className="flex items-center gap-3">
                    {item.image && <img src={item.image} alt={item.productName} className="h-12 w-12 rounded object-cover" />}
                    <div className="text-sm">{item.productName}</div>
                  </div>
                  <div className="text-sm">${item.price} x {item.quantity}</div>
                </div>
              ))}
            </div>

            {order.status === 'pending' && (
              <div className="mt-3">
                <button onClick={() => onCancelOrder(order._id)} className="cta-muted border-red-300 text-red-700">Cancel Order</button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}

export default Orders
