import { walletFor } from "./wallet"
import { categoryLabels, type CategoryType, type Goal, type Insight, type Transaction } from "./types"

// Mock data inicial
export const mockTransactions: Transaction[] = [
  {
    id: "1",
    description: "Salario",
    amount: 5000,
    type: "income",
    category: "salario",
    date: "2026-03-01",
    createdAt: "2026-03-01T08:00:00",
  },
  {
    id: "2",
    description: "Supermercado",
    amount: 450,
    type: "expense",
    category: "alimentacao",
    date: "2026-03-05",
    createdAt: "2026-03-05T14:30:00",
  },
  {
    id: "3",
    description: "Uber",
    amount: 85,
    type: "expense",
    category: "transporte",
    date: "2026-03-08",
    createdAt: "2026-03-08T19:15:00",
  },
  {
    id: "4",
    description: "Academia",
    amount: 120,
    type: "expense",
    category: "saude",
    date: "2026-03-10",
    createdAt: "2026-03-10T07:00:00",
  },
  {
    id: "5",
    description: "Netflix",
    amount: 55,
    type: "expense",
    category: "lazer",
    date: "2026-03-12",
    createdAt: "2026-03-12T20:00:00",
  },
  {
    id: "6",
    description: "Aluguel",
    amount: 1500,
    type: "expense",
    category: "moradia",
    date: "2026-03-15",
    createdAt: "2026-03-15T09:00:00",
  },
  {
    id: "7",
    description: "Freelance",
    amount: 800,
    type: "income",
    category: "outros",
    date: "2026-03-18",
    createdAt: "2026-03-18T16:45:00",
  },
  {
    id: "8",
    description: "Curso Online",
    amount: 200,
    type: "expense",
    category: "educacao",
    date: "2026-03-20",
    createdAt: "2026-03-20T11:30:00",
  },
  {
    id: "9",
    description: "Restaurante",
    amount: 180,
    type: "expense",
    category: "alimentacao",
    date: "2026-03-22",
    createdAt: "2026-03-22T21:00:00",
  },
  {
    id: "10",
    description: "Gasolina",
    amount: 250,
    type: "expense",
    category: "transporte",
    date: "2026-03-25",
    createdAt: "2026-03-25T18:00:00",
  },
]

export const mockGoals: Goal[] = [
  {
    id: "1",
    name: "Reserva de Emergencia",
    targetAmount: 15000,
    currentAmount: 8500,
    deadline: "2026-12-31",
    createdAt: "2026-01-01T00:00:00",
  },
  {
    id: "2",
    name: "Viagem",
    targetAmount: 5000,
    currentAmount: 2200,
    deadline: "2026-07-15",
    createdAt: "2026-02-01T00:00:00",
  },
  {
    id: "3",
    name: "Notebook Novo",
    targetAmount: 4000,
    currentAmount: 1000,
    deadline: "2026-06-01",
    createdAt: "2026-03-01T00:00:00",
  },
]

export const mockInsights: Insight[] = [
  {
    id: "1",
    type: "warning",
    title: "Gastos com alimentacao acima da media",
    description:
      "Voce gastou 15% a mais com alimentacao este mes comparado com a media dos ultimos 3 meses.",
    createdAt: "2026-03-28T10:00:00",
  },
  {
    id: "2",
    type: "tip",
    title: "Oportunidade de economia",
    description:
      "Considere revisar suas assinaturas de streaming. Voce esta pagando por 3 servicos que podem ser redundantes.",
    createdAt: "2026-03-27T14:00:00",
  },
  {
    id: "3",
    type: "achievement",
    title: "Meta parcial atingida!",
    description:
      "Parabens! Voce atingiu 50% da sua meta de Reserva de Emergencia.",
    createdAt: "2026-03-20T09:00:00",
  },
]

// Funcoes utilitarias para calculos
export function calculateTotalIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)
}

export function calculateTotalExpenses(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)
}

export function calculateBalance(transactions: Transaction[]): number {
  return calculateTotalIncome(transactions) - calculateTotalExpenses(transactions)
}

export function getExpensesByCategory(
  transactions: Transaction[]
): Record<string, number> {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce(
      (acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount
        return acc
      },
      {} as Record<string, number>
    )
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

/** Converte "AAAA-MM-DD" em data local (evita o dia "voltar" por causa do fuso). */
export function parseLocalDate(date: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return new Date(date)
}

export function todayISO(): string {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function formatDate(date: string): string {
  return parseLocalDate(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  })
}

const MONTH_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

/**
 * Entradas e saidas por mes. Termina no mes da transacao mais recente
 * (ou no mes atual, se nao houver transacoes) e volta `months` meses.
 */
export function getMonthlySummary(
  transactions: Transaction[],
  months = 6,
  /** Ultimo mes do grafico ("AAAA-MM"); sem ele, usa o mes da transacao mais recente */
  endMonth?: string
): { month: string; income: number; expenses: number }[] {
  const latest = transactions.reduce<Date | null>((acc, t) => {
    const d = parseLocalDate(t.date)
    return !acc || d > acc ? d : acc
  }, null)
  const end = endMonth
    ? new Date(Number(endMonth.slice(0, 4)), Number(endMonth.slice(5, 7)) - 1, 1)
    : latest ?? new Date()

  const buckets: { key: string; month: string; income: number; expenses: number }[] = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(end.getFullYear(), end.getMonth() - i, 1)
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: MONTH_LABELS[d.getMonth()],
      income: 0,
      expenses: 0,
    })
  }
  const byKey = new Map(buckets.map((b) => [b.key, b]))
  for (const t of transactions) {
    const d = parseLocalDate(t.date)
    const b = byKey.get(`${d.getFullYear()}-${d.getMonth()}`)
    if (!b) continue
    if (t.type === "income") b.income += t.amount
    else b.expenses += t.amount
  }
  return buckets.map(({ month, income, expenses }) => ({ month, income, expenses }))
}

/** Gera insights a partir dos dados reais do usuario (regras simples, sem chamada externa). */
export function generateInsights(transactions: Transaction[], goals: Goal[]): Insight[] {
  const insights: Insight[] = []
  const now = new Date().toISOString()
  const income = calculateTotalIncome(transactions)
  const expenses = calculateTotalExpenses(transactions)

  if (transactions.length === 0) {
    insights.push({
      id: "start",
      type: "tip",
      title: "Comece registrando seus lançamentos",
      description:
        "Adicione suas entradas e saídas para receber análises personalizadas sobre seus gastos.",
      createdAt: now,
    })
    return insights
  }

  if (income > 0) {
    const savingsRate = (income - expenses) / income
    if (savingsRate < 0) {
      insights.push({
        id: "negative-balance",
        type: "warning",
        title: "Você está gastando mais do que ganha",
        description: `Suas saídas superam as entradas em ${formatCurrency(expenses - income)}. Revise os gastos não essenciais.`,
        createdAt: now,
      })
    } else if (savingsRate >= 0.2) {
      insights.push({
        id: "good-savings",
        type: "achievement",
        title: `Você está guardando ${(savingsRate * 100).toFixed(0)}% da sua renda`,
        description:
          "Ótimo! Guardar 20% ou mais da renda é uma excelente prática. Considere direcionar o excedente para suas metas.",
        createdAt: now,
      })
    } else {
      insights.push({
        id: "low-savings",
        type: "tip",
        title: `Sua taxa de economia é de ${(savingsRate * 100).toFixed(0)}%`,
        description:
          "Uma referência comum é a regra 50/30/20: 50% para necessidades, 30% para desejos e 20% para poupar.",
        createdAt: now,
      })
    }
  }

  const byCategory = Object.entries(getExpensesByCategory(transactions)).sort(
    (a, b) => b[1] - a[1]
  )
  if (byCategory.length > 0 && expenses > 0) {
    const [cat, value] = byCategory[0]
    const share = value / expenses
    insights.push({
      id: "top-category",
      type: share > 0.4 ? "warning" : "tip",
      title: `${categoryLabels[cat as CategoryType] ?? cat} é sua maior despesa`,
      description: `Representa ${(share * 100).toFixed(0)}% das suas saídas (${formatCurrency(value)}).${
        share > 0.4 ? " Vale a pena ver se há espaço para reduzir." : ""
      }`,
      createdAt: now,
    })
  }

  const leisure = getExpensesByCategory(transactions).lazer ?? 0
  if (income > 0 && leisure / income > 0.1) {
    insights.push({
      id: "leisure",
      type: "tip",
      title: "Revise gastos com lazer e assinaturas",
      description: `Lazer consome ${((leisure / income) * 100).toFixed(0)}% da sua renda. Assinaturas pouco usadas são um bom ponto de partida para economizar.`,
      createdAt: now,
    })
  }

  for (const goal of goals) {
    const progress = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0
    if (progress >= 1) {
      insights.push({
        id: `goal-done-${goal.id}`,
        type: "achievement",
        title: `Meta "${goal.name}" concluída!`,
        description: `Parabéns! Você juntou ${formatCurrency(goal.currentAmount)}.`,
        createdAt: now,
      })
    } else if (progress >= 0.5) {
      insights.push({
        id: `goal-half-${goal.id}`,
        type: "achievement",
        title: `Mais da metade da meta "${goal.name}"`,
        description: `Você já tem ${(progress * 100).toFixed(0)}% do valor. Faltam ${formatCurrency(goal.targetAmount - goal.currentAmount)}.`,
        createdAt: now,
      })
    } else {
      const deadline = parseLocalDate(goal.deadline)
      const monthsLeft = Math.max(
        1,
        (deadline.getFullYear() - new Date().getFullYear()) * 12 +
          deadline.getMonth() -
          new Date().getMonth()
      )
      if (deadline > new Date()) {
        insights.push({
          id: `goal-plan-${goal.id}`,
          type: "tip",
          title: `Plano para "${goal.name}"`,
          description: `Guardando ${formatCurrency((goal.targetAmount - goal.currentAmount) / monthsLeft)} por mês você alcança a meta no prazo.`,
          createdAt: now,
        })
      } else {
        insights.push({
          id: `goal-late-${goal.id}`,
          type: "warning",
          title: `Prazo da meta "${goal.name}" encerrado`,
          description: "Considere definir um novo prazo ou ajustar o valor alvo.",
          createdAt: now,
        })
      }
    }
  }

  return insights
}

/** Resumo enviado ao assistente de IA para respostas personalizadas. */
export function buildFinancialSummary(transactions: Transaction[], goals: Goal[]): string {
  const today = todayISO()
  const thisMonth = today.slice(0, 7)
  const monthTx = transactions.filter((t) => t.date.slice(0, 7) === thisMonth)

  const income = calculateTotalIncome(monthTx)
  const expenses = calculateTotalExpenses(monthTx)
  const categories = Object.entries(getExpensesByCategory(monthTx))
    .sort((a, b) => b[1] - a[1])
    .map(([c, v]) => `${categoryLabels[c as CategoryType] ?? c}: ${formatCurrency(v)}`)
    .join("; ")

  // Proximos 3 meses: o que ja esta lancado (parcelas, contas, salario fixo)
  const upcoming: string[] = []
  for (let i = 1; i <= 3; i++) {
    const d = parseLocalDate(`${thisMonth}-01`)
    const key = new Date(d.getFullYear(), d.getMonth() + i, 1)
    const m = `${key.getFullYear()}-${String(key.getMonth() + 1).padStart(2, "0")}`
    const tx = transactions.filter((t) => t.date.slice(0, 7) === m)
    if (tx.length === 0) continue
    upcoming.push(
      `${MONTH_LABELS[key.getMonth()]}/${key.getFullYear()}: entradas ${formatCurrency(
        calculateTotalIncome(tx)
      )}, saídas ${formatCurrency(calculateTotalExpenses(tx))}`
    )
  }
  const activeInstallments = new Set(
    transactions
      .filter((t) => t.type === "expense" && t.installmentGroup && t.date.slice(0, 7) > thisMonth)
      .map((t) => t.installmentGroup)
  ).size

  const goalsText = goals
    .map(
      (g) =>
        `${g.name}: ${formatCurrency(g.currentAmount)} de ${formatCurrency(g.targetAmount)} até ${g.deadline}`
    )
    .join("; ")
  return [
    `Hoje: ${today}`,
    `Mês atual - entradas: ${formatCurrency(income)}`,
    `Mês atual - saídas: ${formatCurrency(expenses)}`,
    `Mês atual - sobra: ${formatCurrency(income - expenses)}`,
    `Gastos do mês por categoria: ${categories || "nenhum"}`,
    `Contas do mês ainda não pagas: ${
      monthTx
        .filter((t) => t.type === "expense" && t.paid === false)
        .map((t) => `${t.description} ${formatCurrency(t.amount)} (dia ${Number(t.date.slice(8, 10))})`)
        .slice(0, 15)
        .join("; ") || "nenhuma"
    }`,
    `Na carteira agora (só o que já foi marcado como pago/recebido): ${formatCurrency(
      walletFor(transactions, thisMonth).wallet
    )}`,
    `Já lançado nos próximos meses: ${upcoming.join("; ") || "nada"}`,
    `Compras parceladas ainda em andamento: ${activeInstallments}`,
    `Metas: ${goalsText || "nenhuma"}`,
  ].join("\n")
}
