/**
 * One button component for the whole app: `variant` picks the style,
 * `icon` / `iconRight` take a Lucide component.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  const classes = ['btn', `btn-${variant}`, size === 'sm' ? 'btn-sm' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} {...rest}>
      {Icon ? <Icon aria-hidden="true" /> : null}
      {children}
      {IconRight ? <IconRight aria-hidden="true" /> : null}
    </button>
  )
}
