import { useId } from 'react'

/**
 * Filled icons drawn to match the Figma donor screens
 * (lucide only has outline icons; these follow the same 24×24 grid).
 */

/** Glossy blood drop (home "Blood requests" tile) */
export function DropFilled({ className = '' }) {
  const id = useId()
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <radialGradient id={`${id}-g`} cx="38%" cy="58%" r="70%" fx="35%" fy="50%">
          <stop offset="0%" stopColor="#e8434b" />
          <stop offset="55%" stopColor="#b8262c" />
          <stop offset="100%" stopColor="#7e1219" />
        </radialGradient>
      </defs>
      <path d="M12 1.6C10.2 4.8 4.6 9.6 4.6 14.8a7.4 7.4 0 0 0 14.8 0C19.4 9.6 13.8 4.8 12 1.6Z" fill={`url(#${id}-g)`} />
      <ellipse cx="9.2" cy="13.6" rx="1.2" ry="2.3" transform="rotate(18 9.2 13.6)" fill="#fff" opacity=".55" />
    </svg>
  )
}

/** Solid map pin with a hole (home "Donation centers" tile) */
export function PinFilled({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z"
      />
    </svg>
  )
}

/** Calendar with a filled dot grid (home "My appointments" tile) */
export function CalendarGrid({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
      <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
      <g fill="currentColor" stroke="none">
        <rect x="6.6" y="12" width="2.6" height="2.6" rx=".6" />
        <rect x="10.7" y="12" width="2.6" height="2.6" rx=".6" />
        <rect x="14.8" y="12" width="2.6" height="2.6" rx=".6" />
        <rect x="6.6" y="16" width="2.6" height="2.6" rx=".6" />
        <rect x="10.7" y="16" width="2.6" height="2.6" rx=".6" />
        <rect x="14.8" y="16" width="2.6" height="2.6" rx=".6" />
      </g>
    </svg>
  )
}

/** Solid house (active "Home" tab) */
export function HomeFilled({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M10 20v-5.5h4V20h5v-8h3L12 3 2 12h3v8h5Z" />
    </svg>
  )
}

/** Solid person (the "My account" tab) */
export function PersonFilled({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <circle cx="12" cy="7.5" r="4.3" />
      <path d="M12 13.6c-3.4 0-8 1.7-8 4.4V21h16v-3c0-2.7-4.6-4.4-8-4.4Z" />
    </svg>
  )
}
