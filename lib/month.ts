/** Utilitarios de mes no formato "AAAA-MM" (ex.: "2026-12"). */

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
]

export const MONTH_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]

const pad = (n: number) => String(n).padStart(2, "0")

export function currentMonth(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

/** Mes de uma data "AAAA-MM-DD". */
export function monthOf(date: string): string {
  return date.slice(0, 7)
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

/** "Dezembro 2026" */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number)
  return `${MONTH_NAMES[m - 1]} ${y}`
}

/** "dez/26" */
export function monthShortLabel(month: string): string {
  const [y, m] = month.split("-").map(Number)
  return `${MONTH_SHORT[m - 1]}/${String(y).slice(2)}`
}

/**
 * Soma meses a uma data "AAAA-MM-DD" mantendo o dia. Se o mes nao tiver esse
 * dia (ex.: 31 em fevereiro), usa o ultimo dia do mes.
 */
export function addMonthsToDate(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number)
  const first = new Date(y, m - 1 + months, 1)
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return `${first.getFullYear()}-${pad(first.getMonth() + 1)}-${pad(Math.min(d, lastDay))}`
}

/** Data padrao ao lancar algo no mes selecionado: hoje, ou o mesmo dia naquele mes. */
export function defaultDateForMonth(month: string): string {
  const today = new Date()
  const todayMonth = `${today.getFullYear()}-${pad(today.getMonth() + 1)}`
  const todayISO = `${todayMonth}-${pad(today.getDate())}`
  if (month === todayMonth) return todayISO
  return addMonthsToDate(todayISO, monthDiff(todayMonth, month))
}

/** Quantos meses de `from` ate `to`. */
export function monthDiff(from: string, to: string): number {
  const [y1, m1] = from.split("-").map(Number)
  const [y2, m2] = to.split("-").map(Number)
  return (y2 - y1) * 12 + (m2 - m1)
}

/**
 * Divide um valor total em parcelas com centavos exatos.
 * Ex.: 100 em 3x -> [33.34, 33.33, 33.33]
 */
export function splitInstallments(total: number, count: number): number[] {
  const cents = Math.round(total * 100)
  const base = Math.floor(cents / count)
  const remainder = cents - base * count
  return Array.from({ length: count }, (_, i) => (base + (i < remainder ? 1 : 0)) / 100)
}

/** Data no mes "AAAA-MM" com o dia escolhido (usa o ultimo dia se o mes for mais curto). */
export function withDay(month: string, day: number): string {
  const [y, m] = month.split("-").map(Number)
  const lastDay = new Date(y, m, 0).getDate()
  return `${month}-${pad(Math.min(Math.max(day, 1), lastDay))}`
}
