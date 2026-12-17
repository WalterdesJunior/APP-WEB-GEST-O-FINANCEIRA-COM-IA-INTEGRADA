import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function PageHeader({ title, description, action, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "mb-6 flex flex-col gap-4 xl:mb-7 xl:flex-row xl:items-center xl:justify-between",
        className
      )}
    >
      <div className="min-w-0">
        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-white sm:text-[34px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-[#b4bfc1] sm:text-[17px]">{description}</p>
        )}
      </div>
      {action && (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:shrink-0 xl:justify-end">
          {action}
        </div>
      )}
    </header>
  )
}
