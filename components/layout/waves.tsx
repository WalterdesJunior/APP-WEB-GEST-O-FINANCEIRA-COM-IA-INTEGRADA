import { cn } from "@/lib/utils"

/** Ondas decorativas em verde-azulado (fundo do menu lateral e do card principal). */
export function Waves({ className, id = "w" }: { className?: string; id?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none absolute", className)}
      viewBox="0 0 400 600"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2cc4b5" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0b3b3a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#1a8f87" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0a2a2a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-c`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#3fd6c6" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#3fd6c6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 210 C 90 150, 170 260, 260 200 S 380 120, 400 150 L 400 600 L 0 600 Z" fill={`url(#${id}-b)`} />
      <path d="M0 300 C 110 230, 190 360, 290 300 S 390 230, 400 250 L 400 600 L 0 600 Z" fill={`url(#${id}-a)`} />
      <path d="M0 420 C 80 360, 200 470, 300 400 S 390 350, 400 370 L 400 600 L 0 600 Z" fill={`url(#${id}-c)`} />
      <path
        d="M0 300 C 110 230, 190 360, 290 300 S 390 230, 400 250"
        fill="none"
        stroke="#3fd6c6"
        strokeOpacity="0.25"
        strokeWidth="1.2"
      />
    </svg>
  )
}

/** Logo do FinControl (quadrado verde-azulado com carteira). */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2cc4b5] to-[#178f86] shadow-[0_6px_20px_-6px_rgba(44,196,181,0.6)]",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[55%] w-[55%]" fill="none" stroke="#03211e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 7V5.5A1.5 1.5 0 0 0 15.5 4H6.5a2.5 2.5 0 0 0 0 5H18a1.5 1.5 0 0 1 1.5 1.5V13" />
        <path d="M4 6.5v11A2.5 2.5 0 0 0 6.5 20H18a1.5 1.5 0 0 0 1.5-1.5V16" />
        <path d="M20.5 13v3h-3a1.5 1.5 0 0 1 0-3z" />
      </svg>
    </span>
  )
}
