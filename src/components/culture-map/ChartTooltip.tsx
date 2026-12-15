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
  backgroundColor: 'white',
  border: '1px solid #e5e7eb',
  borderRadius: '0.5rem',
  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.08)',
  color: '#111827',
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
