'use client'
import { useState } from 'react'
export default function Guide({ chapters }) {
  const [query, search] = useState('')
  const results = chapters.filter((c) => c.join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <>
      <div className="ownerActions">
        <input
          type="search"
          aria-label="Cari panduan"
          placeholder="Cari menu, OTP, draf…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button onClick={() => window.print()}>Cetak / Simpan PDF</button>
      </div>
      {!results.length && <p role="status">Tidak ditemukan. Coba kata lain.</p>}
      <div className="guide">
        <nav aria-label="Bab">
          {results.map(([title]) => (
            <a key={title} href={'#bab-' + chapters.findIndex((c) => c[0] === title)}>
              {title}
            </a>
          ))}
        </nav>
        <div>
          {results.map(([title, ...lines]) => {
            const index = chapters.findIndex((c) => c[0] === title)
            return (
              <article key={title} id={'bab-' + index}>
                <div className="micro">Bab {String(index + 1).padStart(2, '0')}</div>
                <h2>{title}</h2>
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </article>
            )
          })}
        </div>
      </div>
    </>
  )
}
