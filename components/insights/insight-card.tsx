"use client"

import { AlertTriangle, Lightbulb, Trophy } from "lucide-react"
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

  return (
    <Card className="border-border bg-card overflow-hidden transition-all hover:shadow-lg">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12",
              config.bgColor
            )}
          >
            <Icon className={cn("h-6 w-6", config.iconColor)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={config.badgeVariant}>{config.label}</Badge>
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
