'use client'

import { TooltipWithBounds, defaultStyles } from '@visx/tooltip'
import type { ReactNode } from 'react'

type ChartTooltipProps = {
  open: boolean
  left?: number
  top?: number
  children: ReactNode
}

const tooltipStyles = {
  ...defaultStyles,
  zIndex: 30,
  backgroundColor: '#fff1e5',
  border: '1px solid #1a1a1a',
  borderRadius: 0,
  boxShadow: 'none',
  color: '#1a1a1a',
  fontSize: '0.8125rem',
  lineHeight: '1.25rem',
  maxWidth: 220,
  padding: '0.5rem 0.75rem',
}

export default function ChartTooltip({
  open,
  left = 0,
  top = 0,
  children,
}: ChartTooltipProps) {
  if (!open) return null

  return (
    <TooltipWithBounds left={left} top={top} style={tooltipStyles}>
      {children}
    </TooltipWithBounds>
  )
}
