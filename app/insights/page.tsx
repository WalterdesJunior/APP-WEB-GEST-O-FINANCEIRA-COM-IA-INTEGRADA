"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { InsightCard } from "@/components/insights/insight-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Insight } from "@/lib/types"
import { mockInsights } from "@/lib/store"
import { AlertTriangle, Lightbulb, Trophy, Sparkles, RefreshCw } from "lucide-react"

const additionalInsights: Insight[] = [
  {
    id: "4",
    type: "tip",
    title: "Considere automatizar suas economias",
    description:
      "Configure uma transferencia automatica mensal para sua conta poupanca logo apos receber o salario. Isso ajuda a economizar sem esforco.",
    createdAt: "2026-03-15T08:00:00",
  },
  {
    id: "5",
    type: "warning",
    title: "Gastos com transporte em alta",
    description:
      "Seus gastos com transporte aumentaram 25% este mes. Considere usar transporte publico ou caronas compartilhadas para economizar.",
    createdAt: "2026-03-24T11:00:00",
  },
  {
    id: "6",
    type: "achievement",
    title: "30 dias sem compras por impulso!",
    description:
      "Parabens! Voce completou um mes inteiro sem gastos nao planejados. Continue assim!",
    createdAt: "2026-03-26T15:00:00",
  },
  {
    id: "7",
    type: "tip",
    title: "Revise suas assinaturas",
    description:
      "Voce tem 5 assinaturas ativas totalizando R$ 180/mes. Algumas podem estar sendo subutilizadas.",
    createdAt: "2026-03-22T09:00:00",
  },
]

export default function InsightsPage() {
  const [insights] = useState<Insight[]>([...mockInsights, ...additionalInsights])
  const [activeTab, setActiveTab] = useState("all")
  const [isRefreshing, setIsRefreshing] = useState(false)

  const filteredInsights =
    activeTab === "all"
      ? insights
      : insights.filter((i) => i.type === activeTab)

  const warningCount = insights.filter((i) => i.type === "warning").length
  const tipCount = insights.filter((i) => i.type === "tip").length
  const achievementCount = insights.filter((i) => i.type === "achievement").length

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 1500)
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <header className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Insights de IA
              </h1>
              <p className="text-muted-foreground">
                Analises inteligentes sobre suas financas
              </p>
            </div>
            <Button
              variant="outline"
              className="gap-2"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Atualizar Insights
            </Button>
          </header>

          <div className="mb-8 grid gap-4 md:grid-cols-4">
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Insights
                </CardTitle>
                <Sparkles className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">
                  {insights.length}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Alertas
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-warning">{warningCount}</p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Dicas
                </CardTitle>
                <Lightbulb className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{tipCount}</p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Conquistas
                </CardTitle>
                <Trophy className="h-4 w-4 text-chart-3" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-chart-3">
                  {achievementCount}
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-4"
          >
            <TabsList className="bg-secondary">
              <TabsTrigger value="all">Todos</TabsTrigger>
              <TabsTrigger value="warning">Alertas</TabsTrigger>
              <TabsTrigger value="tip">Dicas</TabsTrigger>
              <TabsTrigger value="achievement">Conquistas</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {filteredInsights.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16">
                  <Sparkles className="h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-medium text-foreground">
                    Nenhum insight encontrado
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Continue usando o app para receber insights personalizados
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredInsights
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((insight) => (
                      <InsightCard key={insight.id} insight={insight} />
                    ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
