import React from 'react'

export default function AboutPage() {
  return (
    <div className="page-shell">
      <section className="glass-card p-6 md:p-10">
        <h1 className="section-title mb-4">About AnimeWorld</h1>
        <p className="max-w-3xl text-slate-600">
          AnimeWorld is a streetwear-focused anime fashion store. We build everyday pieces inspired by iconic
          characters, scenes, and fandom energy while keeping comfort and quality at the center.
        </p>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          { title: '2019', text: 'Community launched with fan-designed drops.' },
          { title: '50k+', text: 'Orders shipped across India and beyond.' },
          { title: '4.8/5', text: 'Average customer rating on design quality.' },
        ].map((item) => (
          <article key={item.title} className="glass-card p-5">
            <h2 className="text-2xl font-bold">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.text}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <article className="glass-card p-6">
          <h3 className="mb-2 text-xl font-semibold">Our Mission</h3>
          <p className="text-sm text-slate-600">
            Turn fandom into premium daily fashion, with reliable fits, bold identity, and affordable quality.
          </p>
        </article>
        <article className="glass-card p-6">
          <h3 className="mb-2 text-xl font-semibold">Our Promise</h3>
          <p className="text-sm text-slate-600">
            Clear product quality, secure checkout, transparent updates, and helpful post-order support.
          </p>
        </article>
      </section>

      <section className="mt-6 glass-card p-6">
        <h2 className="mb-4 text-xl font-semibold">What You Can Shop</h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {['Graphic Tees', 'Oversized Fits', 'Lightweight Hoodies', 'Minimal Prints', 'Seasonal Drops', 'Gift Picks'].map((item) => (
            <div key={item} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">{item}</div>
          ))}
        </div>
      </section>
    </div>
  )
}
