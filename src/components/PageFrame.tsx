import type { ReactNode } from "react"

export const pageFrame = "max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-8"
export const pageTitle = "font-headline text-headline-lg text-on-surface"

const button = "inline-flex items-center justify-center gap-2 max-w-full min-h-11 px-5 py-3 rounded font-label text-label-lg font-semibold text-center [overflow-wrap:anywhere] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
export const primaryButton = button + " bg-primary text-on-primary hover:bg-primary-deep"
export const secondaryButton = button + " border border-primary bg-surface text-primary hover:bg-primary-container"

type Props = {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function PageFrame({ title, description, actions, children }: Props) {
  return (
    <div className={pageFrame}>
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 min-w-0">
          <h1 className={pageTitle}>{title}</h1>
          {description && <p className="text-body-md text-on-surface-subtle max-w-3xl">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2 lg:justify-end lg:max-w-[48%] lg:shrink-0">{actions}</div>}
      </header>
      {children}
    </div>
  )
}
