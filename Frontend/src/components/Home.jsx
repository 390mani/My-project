import React from 'react'
import { GoArrowRight } from 'react-icons/go'
import { useNavigate } from 'react-router-dom'

const Home = () => {
  const navigate = useNavigate()

  return (
    <div className="page-shell">
      <section className="glass-card grid items-center gap-10 p-6 md:grid-cols-2 md:p-10">
        <div>
          <p className="mb-3 inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">Limited Drop Season</p>
          <h1 className="section-title mb-5 text-4xl md:text-6xl">Wear Your Favorite Stories</h1>
          <p className="mb-7 text-slate-600 md:text-lg">
            AnimeWorld blends anime culture with modern streetwear. Discover oversized tees, bold graphics,
            and collector-style limited editions.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => navigate('/product')} className="cta-primary group">
              Shop Collection
              <GoArrowRight className="ml-2 text-lg transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button onClick={() => navigate('/about')} className="cta-muted">Our Story</button>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-rose-200 to-sky-200 blur-2xl"></div>
          <img src="/Logo-2.png" alt="Anime shop logo" className="relative mx-auto w-full max-w-md object-contain" />
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          { title: 'Express Delivery', description: 'Fast shipping across India with tracking on every order.' },
          { title: 'Premium Fabric', description: 'Soft 240 GSM cotton blends made for daily wear.' },
          { title: 'Easy Returns', description: '7-day replacement support for size and quality issues.' },
        ].map((item) => (
          <article key={item.title} className="glass-card p-5">
            <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
            <p className="text-sm text-slate-600">{item.description}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 glass-card p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="section-title text-2xl">Popular Categories</h2>
          <button onClick={() => navigate('/product')} className="cta-muted">View All</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {['Tshirt','Oversize tshirt', 'Sweatshirt', 'Hoodies','Polo','Printed tshirt','Formal tshirt', 'Limited Edition'].map((category) => (
            <button
              key={category}
              onClick={() => navigate(`/product?category=${encodeURIComponent(category)}`)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-left font-medium transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {category}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
