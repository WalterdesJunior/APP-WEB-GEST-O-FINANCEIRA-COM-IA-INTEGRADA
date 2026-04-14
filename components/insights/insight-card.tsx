"use client"

import { AlertTriangle, Lightbulb, Trophy, Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Insight } from "@/lib/types"
import { cn } from "@/lib/utils"

interface InsightCardProps {
  insight: Insight
}

const insightConfig = {
  warning: {
    icon: AlertTriangle,
    label: "Alerta",
    bgColor: "bg-warning/10",
    iconColor: "text-warning",
    badgeVariant: "outline" as const,
  },
  tip: {
    icon: Lightbulb,
    label: "Dica",
    bgColor: "bg-primary/10",
    iconColor: "text-primary",
    badgeVariant: "default" as const,
  },
  achievement: {
    icon: Trophy,
    label: "Conquista",
    bgColor: "bg-chart-3/20",
    iconColor: "text-chart-3",
    badgeVariant: "secondary" as const,
  },
}

export function InsightCard({ insight }: InsightCardProps) {
  const config = insightConfig[insight.type]
  const Icon = config.icon

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (diffDays === 0) return "Hoje"
    if (diffDays === 1) return "Ontem"
    if (diffDays < 7) return `${diffDays} dias atras`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} semanas atras`
    return `${Math.floor(diffDays / 30)} meses atras`
  }

  return (
    <Card className="border-border bg-card overflow-hidden transition-all hover:shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
              config.bgColor
            )}
          >
            <Icon className={cn("h-6 w-6", config.iconColor)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={config.badgeVariant}>{config.label}</Badge>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatRelativeTime(insight.createdAt)}
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-1">
              {insight.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {insight.description}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
