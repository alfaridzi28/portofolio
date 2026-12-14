'use client'
export default function ErrorScreen({ reset }: { reset: () => void }) {
  return (
    <main className="wrap section">
      <h1>Halaman belum bisa dimuat.</h1>
      <button className="primary" onClick={reset}>
        Coba lagi
      </button>
    </main>
  )
}
