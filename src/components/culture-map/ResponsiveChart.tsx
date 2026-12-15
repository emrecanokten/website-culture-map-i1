'use client'

import type { ReactNode } from 'react'
import { ParentSize } from '@visx/responsive'

type ResponsiveChartProps = {
  children: (dims: { width: number; height: number }) => ReactNode
  className?: string
  minHeight?: number
}

export default function ResponsiveChart({
  children,
  className,
  minHeight = 320,
}: ResponsiveChartProps) {
  const usesCssHeight = Boolean(className?.match(/(?:^|\s)h-/))

  return (
    <div
      className={className}
      style={{
        width: '100%',
        minHeight,
        height: usesCssHeight ? undefined : minHeight,
      }}
    >
      <ParentSize debounceTime={10}>
        {({ width, height }) =>
          width > 10 && height > 10 ? children({ width, height }) : null
        }
      </ParentSize>
    </div>
  )
}
