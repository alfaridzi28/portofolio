import { createElement } from 'react'
import { ImageResponse } from 'next/og'
export async function GET(req: Request, { params }: { params: Promise<{ size: string }> }) {
  const n = Number((await params).size)
  if (![192, 180, 512].includes(n)) return new Response(null, { status: 404 })
  return new ImageResponse(
    createElement(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          background: '#111c23',
          fontSize: n * 0.54,
          color: '#a5f2d3',
          fontWeight: 900,
        },
      },
      'R.',
    ),
    { width: n, height: n },
  )
}
