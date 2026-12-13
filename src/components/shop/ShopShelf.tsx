import type { HTMLAttributes, ReactNode } from 'react'

interface ShopShelfProps {
  title: string
  action?: ReactNode
  children: ReactNode
}

export function ShopShelf({ title, action, children }: ShopShelfProps) {
  return (
    <section className="relative shop-shelf-unit z-1">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="shop-sign px-4 py-1.5 text-lg font-bold sm:text-xl">
          {title}
        </h2>
        {action}
      </div>
      <div className="shop-shelf-back pt-4 px-4">{children}</div>
    </section>
  )
}

export function ShopShelfRow({
  children,
  size,
  className = '',
}: {
  children: ReactNode
  size?: '3' | '4'
  className?: string
}) {
  return (
    <div className={[`grid grid-cols-1 sm:grid-cols-2 ${size === '3' ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`, className].join(' ')}>
      {children}
    </div>
  )
}

export function ShopPlank() {
  return <div aria-hidden className="shop-plank w-full" />
}

interface ShopShelfSlotProps {
  /** Goods standing on the plank (sign, item, sticker...). */
  children: ReactNode
  /** Rendered below the plank, e.g. the buy button. */
  footer?: ReactNode
  rootProps?: HTMLAttributes<HTMLDivElement> & {
    [attribute: `data-${string}`]: string
  }
}

/** One slot of the shelf: goods on a plank, buy button underneath. */
export function ShopShelfSlot({
  children,
  footer,
  rootProps,
}: ShopShelfSlotProps) {
  return (
    <div className="flex flex-col items-center" {...rootProps}>
      <div className="flex w-full flex-1 flex-col items-center justify-end gap-3 px-3 pb-3">
        {children}
      </div>
      <ShopPlank />
      <div className="flex min-h-16 items-center justify-center py-3">
        {footer}
      </div>
    </div>
  )
}
