"use client"

import { AlertTriangle, Lightbulb, Trophy } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Insight } from "@/lib/types"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface InsightsPreviewProps {
  insights: Insight[]
}

const insightIcons = {
  warning: AlertTriangle,
  tip: Lightbulb,
  achievement: Trophy,
}

const insightStyles = {
  warning: "bg-warning/10 text-warning",
  tip: "bg-primary/10 text-primary",
  achievement: "bg-chart-3/20 text-chart-3",
}

export function InsightsPreview({ insights }: InsightsPreviewProps) {
  const topInsights = insights.slice(0, 3)

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Insights de IA</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/insights" className="text-primary hover:text-primary/80">
            Ver todos
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {topInsights.map((insight) => {
            const Icon = insightIcons[insight.type]

            return (
              <div
                key={insight.id}
                className="rounded-lg bg-secondary/50 p-3 transition-colors hover:bg-secondary"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      insightStyles[insight.type]
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {insight.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {insight.description}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
