"use client"

import { useMemo, useState } from "react"
import { PageHeader } from "@/components/layout/page-header"
import { InsightCard } from "@/components/insights/insight-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useFinance } from "@/lib/finance-context"
import { generateInsights } from "@/lib/store"
import { AlertTriangle, Lightbulb, Trophy, Sparkles } from "lucide-react"

export default function InsightsPage() {
  const { transactions, goals } = useFinance()
  const insights = useMemo(() => generateInsights(transactions, goals), [transactions, goals])
  const [activeTab, setActiveTab] = useState("all")

  const filteredInsights =
    activeTab === "all"
      ? insights
      : insights.filter((i) => i.type === activeTab)

  const warningCount = insights.filter((i) => i.type === "warning").length
  const tipCount = insights.filter((i) => i.type === "tip").length
  const achievementCount = insights.filter((i) => i.type === "achievement").length

  return (
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <PageHeader
            title="Insights de IA"
            description="Analises automaticas calculadas a partir das suas transacoes e metas"
          />

          <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 md:mb-8 lg:grid-cols-4">
            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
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

            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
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

            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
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

            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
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
            <TabsList className="w-full bg-secondary sm:w-auto">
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
                    .map((insight) => (
                      <InsightCard key={insight.id} insight={insight} />
                    ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
  )
}
