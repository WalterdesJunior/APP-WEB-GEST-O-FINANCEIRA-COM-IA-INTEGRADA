export type TransactionType = "income" | "expense"

export type CategoryType =
  | "alimentacao"
  | "transporte"
  | "moradia"
  | "lazer"
  | "saude"
  | "educacao"
  | "cartao"
  | "contas"
  | "salario"
  | "comissao"
  | "extra"
  | "investimentos"
  | "outros"

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  category: CategoryType
  date: string
  createdAt: string
  /** Compras parceladas: parcelas da mesma compra compartilham o mesmo grupo */
  installmentGroup?: string | null
  /** Numero desta parcela (1, 2, 3...) */
  installmentNumber?: number | null
  /** Quantidade total de parcelas */
  installmentTotal?: number | null
  /** "parcela" = compra parcelada; "mensal" = conta fixa / renda que se repete */
  recurrence?: "parcela" | "mensal" | null
  /** false = ainda nao foi pago (ou recebido). Ausente = pago. */
  paid?: boolean
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string
  createdAt: string
}

export interface Insight {
  id: string
  type: "warning" | "tip" | "achievement"
  title: string
  description: string
  createdAt: string
}

export const categoryLabels: Record<CategoryType, string> = {
  alimentacao: "Alimentacao",
  transporte: "Transporte",
  moradia: "Moradia",
  lazer: "Lazer",
  saude: "Saude",
  educacao: "Educacao",
  cartao: "Cartao de credito",
  contas: "Contas fixas",
  salario: "Salario",
  comissao: "Comissao",
  extra: "Renda extra",
  investimentos: "Investimentos",
  outros: "Outros",
}

export const categoryColors: Record<CategoryType, string> = {
  alimentacao: "hsl(var(--chart-1))",
  transporte: "hsl(var(--chart-2))",
  moradia: "hsl(var(--chart-3))",
  lazer: "hsl(var(--chart-4))",
  saude: "hsl(var(--chart-5))",
  educacao: "hsl(var(--chart-1))",
  cartao: "hsl(var(--chart-2))",
  contas: "hsl(var(--chart-3))",
  salario: "hsl(var(--chart-2))",
  comissao: "hsl(var(--chart-4))",
  extra: "hsl(var(--chart-5))",
  investimentos: "hsl(var(--chart-3))",
  outros: "hsl(var(--chart-4))",
}
