export type TransactionType = "income" | "expense"

export type CategoryType =
  | "alimentacao"
  | "transporte"
  | "moradia"
  | "lazer"
  | "saude"
  | "educacao"
  | "salario"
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
  salario: "Salario",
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
  salario: "hsl(var(--chart-2))",
  investimentos: "hsl(var(--chart-3))",
  outros: "hsl(var(--chart-4))",
}
