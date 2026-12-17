import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FinControl - Controle Financeiro Inteligente',
    short_name: 'FinControl',
    description: 'Controle seus gastos de forma simples e inteligente com insights de IA',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#070b0c',
    theme_color: '#070b0c',
    lang: 'pt-BR',
    categories: ['finance', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Controle do mes', url: '/transacoes', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Chat IA', url: '/chat', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  }
}
