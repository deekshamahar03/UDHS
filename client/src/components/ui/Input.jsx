// Renders a labeled input with helper and validation text.
import { useId } from 'react'

export default function Input({ label, helperText, error, id, className = '', ...props }) {
  const generatedId = useId()
  const inputId = id || generatedId
  const messageId = `${inputId}-message`
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">{label}</label>}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || helperText ? messageId : undefined}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 ${error ? 'border-red-300' : 'border-slate-200'} ${className}`}
        {...props}
      />
      {(error || helperText) && <p id={messageId} className={`text-xs ${error ? 'text-red-600' : 'text-slate-500'}`}>{error || helperText}</p>}
    </div>
  )
}
