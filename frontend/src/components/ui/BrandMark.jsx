/** The VYORA "V" mark. The gradient tile behind it comes from `.brand-mark`. */
export default function BrandMark({ className = 'brand-mark' }) {
  return (
    <span className={className}>
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <path
          d="M17 21 L27 43 L37 21"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="45" cy="24" r="3.5" fill="currentColor" opacity="0.85" />
      </svg>
    </span>
  )
}
