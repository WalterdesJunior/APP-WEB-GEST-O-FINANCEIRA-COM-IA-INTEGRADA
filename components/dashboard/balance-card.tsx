"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  ChevronRight,
  Eye,
  EyeOff,
  TrendingUp,
  WalletCards,
} from "lucide-react"
import { DashCard } from "@/components/dashboard/dash-card"
import { Waves } from "@/components/layout/waves"
import { formatCurrency } from "@/lib/store"
import type { WalletSummary } from "@/lib/wallet"
import { cn } from "@/lib/utils"

interface BalanceCardProps {
  wallet: WalletSummary
  /** Total de renda anotada no mes (marcada ou nao) */
  plannedIncome: number
  /** Total de despesas anotadas no mes (marcadas ou nao) */
  plannedExpenses: number
}

const HIDE_KEY = "fincontrol:hide-values"
const HIDDEN = "R$ ••••"

/** Ring com a % da renda do mes que ja esta comprometida com despesas. */
function SpentRing({ pct, hidden }: { pct: number | null; hidden: boolean }) {
  const r = 52
  const c = 2 * Math.PI * r
  const value = pct === null ? 0 : Math.min(pct, 100)
  const over = pct !== null && pct > 100
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[132px] w-[132px]">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#36d3c3" />
              <stop offset="100%" stopColor="#1a8f87" />
            </linearGradient>
          </defs>
          <circle cx="64" cy="64" r={r} fill="none" stroke="#1b2629" strokeWidth="11" />
          <circle
            cx="64"
            cy="64"
            r={r}
            fill="none"
            stroke={over ? "#ef4b5a" : "url(#ring-grad)"}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * c} ${c}`}
          />
        </svg>
        <p
          className="absolute inset-0 flex items-center justify-center text-[30px] font-bold tracking-tight text-white"
          data-testid="spent-pct"
        >
          {hidden || pct === null ? "—" : `${Math.round(pct)}%`}
        </p>
      </div>
      <p className="mt-2 text-sm text-[#b4bfc1]">da renda gasta</p>
    </div>
  )
}

/** Card principal: "Na carteira" (so o que foi marcado), entradas, saidas e % da renda gasta. */
export function BalanceCard({ wallet, plannedIncome, plannedExpenses }: BalanceCardProps) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    setHidden(localStorage.getItem(HIDE_KEY) === "1")
  }, [])

  const toggle = () => {
    setHidden((h) => {
      localStorage.setItem(HIDE_KEY, h ? "0" : "1")
      return !h
    })
  }

  const money = (v: number) => (hidden ? HIDDEN : formatCurrency(v))
  // Quanto a carteira mudou neste mes (comparado com o que veio do mes anterior)
  const change = wallet.wallet - wallet.carried
  const up = change >= 0
  const pct = plannedIncome > 0 ? (plannedExpenses / plannedIncome) * 100 : null
  const pendingCount = wallet.pending.length

  return (
    <DashCard className="@container h-full" data-testid="balance-card">
      <Waves
        id="hero"
        className="inset-0 h-full w-full -scale-y-100 opacity-55 [mask-image:linear-gradient(105deg,black_15%,transparent_70%)]"
      />
      <div className="relative flex h-full flex-col gap-5 p-5 sm:p-7">
        <div className="flex flex-col gap-6 @[640px]:flex-row @[640px]:items-center">
          {/* Na carteira */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#13393a]/90">
                <WalletCards className="h-6 w-6 text-[#5ee0d2]" />
              </span>
              <p className="text-[17px] font-semibold text-white">Na carteira</p>
              <button
                type="button"
                onClick={toggle}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#b4bfc1] transition-colors hover:bg-white/5 hover:text-white"
                aria-label={hidden ? "Mostrar valores" : "Ocultar valores"}
              >
                {hidden ? <Eye className="h-[18px] w-[18px]" /> : <EyeOff className="h-[18px] w-[18px]" />}
              </button>
            </div>
            <p
              className={cn(
                "mt-4 whitespace-nowrap text-[34px] font-bold leading-none tracking-tight sm:text-[48px]",
                wallet.wallet < 0 ? "text-[#ff6b78]" : "text-white"
              )}
              data-testid="wallet-total"
            >
              {money(wallet.wallet)}
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#b4bfc1]">
              <span
                className={cn(
                  "flex items-center gap-1.5 text-[17px] font-semibold",
                  up ? "text-[#2cc4b5]" : "text-[#ff6b78]"
                )}
              >
                {up ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                {money(Math.abs(change))}
              </span>
              em relação ao mês anterior
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 @[640px]:contents">
            {/* Entradas e saidas */}
            <div className="flex flex-col gap-5 @[640px]:border-l @[640px]:border-white/[0.08] @[640px]:pl-6">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#103133]">
                  <ArrowDown className="h-5 w-5 text-[#2cc4b5]" strokeWidth={2.4} />
                </span>
                <div>
                  <p className="text-sm text-[#b4bfc1]">Entradas</p>
                  <p className="whitespace-nowrap text-lg font-bold text-white" data-testid="month-income">
                    {money(wallet.receivedIn)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3a1419]">
                  <ArrowUp className="h-5 w-5 text-[#ff5b6a]" strokeWidth={2.4} />
                </span>
                <div>
                  <p className="text-sm text-[#b4bfc1]">Saídas</p>
                  <p className="whitespace-nowrap text-lg font-bold text-white" data-testid="month-expenses">
                    {money(wallet.paidOut)}
                  </p>
                </div>
              </div>
            </div>

            {/* % da renda gasta */}
            <div className="@[640px]:border-l @[640px]:border-white/[0.08] @[640px]:pl-6">
              <SpentRing pct={pct} hidden={hidden} />
            </div>
          </div>
        </div>

        <Link
          href="/transacoes"
          className="mt-auto flex items-center gap-4 rounded-xl border border-white/[0.06] bg-[#0f1a1c]/90 px-4 py-3.5 transition-colors hover:bg-[#13211f]"
          data-testid="forecast"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#12302f]">
            <TrendingUp className="h-5 w-5 text-[#2cc4b5]" />
          </span>
          <span className="min-w-0 flex-1 text-[15px] text-[#dbe3e4]">
            {pendingCount > 0 ? "Se tudo for marcado, ficará com: " : "Tudo marcado! Fecha o mês com: "}
            <strong className="whitespace-nowrap font-bold text-white">{money(wallet.forecast)}</strong>
          </span>
          {pendingCount > 0 && (
            <span className="hidden shrink-0 text-xs text-[#b4bfc1] sm:inline">
              {pendingCount} para marcar
            </span>
          )}
          <ChevronRight className="h-5 w-5 shrink-0 text-[#b4bfc1]" />
        </Link>
      </div>
    </DashCard>
  )
}
