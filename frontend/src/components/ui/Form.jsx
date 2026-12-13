/** Label + control wrapper used by every form in the app. */
export function Field({ label, htmlFor, hint, required, className = '', children }) {
  return (
    <div className={`field ${className}`.trim()}>
      {label ? (
        <label className="field-label" htmlFor={htmlFor}>
          {label}
          {required ? <span aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      {children}
      {hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  )
}

export function Input({ className = '', ...rest }) {
  return <input className={`input ${className}`.trim()} {...rest} />
}

export function Select({ className = '', children, ...rest }) {
  return (
    <select className={`select ${className}`.trim()} {...rest}>
      {children}
    </select>
  )
}

export function Textarea({ className = '', rows = 3, ...rest }) {
  return <textarea className={`textarea ${className}`.trim()} rows={rows} {...rest} />
}

export default Field
