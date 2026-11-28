import React from 'react'

// VYORA mark: a geometric V built from two strokes. The right stroke rises above the left,
// reading as upward movement. Uses currentColor so it works on dark and light themes.
export function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="VYORA" role="img">
      <path d="M10 14 L30 52 L38 36" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
      <path d="M54 8 L30 52" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
