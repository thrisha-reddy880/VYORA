import { initialsOf } from '../../utils/format.js'

const TONES = ['brand', 'success', 'warning', 'info', 'neutral']

function toneFor(name = '') {
  let hash = 0
  for (const character of name) {
    hash = (hash + character.charCodeAt(0)) % TONES.length
  }
  return TONES[hash]
}

/** Initials tile — keeps the palette stable for the same person. */
export default function Avatar({ name = '', size = 'md', tone }) {
  const classes = ['avatar', `avatar--${tone || toneFor(name)}`, size === 'lg' ? 'avatar--lg' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} aria-hidden="true">
      {initialsOf(name) || '?'}
    </span>
  )
}
