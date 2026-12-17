const isDev = process.env.NODE_ENV !== 'production'

// Origem do Supabase (API e tempo real) permitida para conexoes do navegador
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseOrigins = (() => {
  try {
    const { host } = new URL(supabaseUrl)
    return [`https://${host}`, `wss://${host}`]
  } catch {
    return []
  }
})()

/**
 * Politica de seguranca de conteudo: o navegador so carrega scripts, estilos,
 * fontes e conexoes do proprio app e do Supabase.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js usa scripts inline para carregar a pagina; em desenvolvimento tambem precisa de eval
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseOrigins.join(' ')}${isDev ? ' ws:' : ''}`.trim(),
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  // Impede que outro site exiba o app dentro de uma moldura (clickjacking)
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // O service worker precisa ser sempre buscado de novo para receber atualizacoes
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ]
  },
}

export default nextConfig
