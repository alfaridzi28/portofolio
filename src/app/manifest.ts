import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Rifqi Al Faridzi · Portofolio',
    short_name: 'Rifqi',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#10181d',
    background_color: '#10181d',
    icons: [192, 512].map((n) => ({ src: '/app-icon/' + n, sizes: n + 'x' + n, type: 'image/png' })),
  }
}
