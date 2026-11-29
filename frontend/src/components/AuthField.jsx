import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/**
 * Labelled input with a leading icon. Focus ring is handled in CSS.
 *  - type="password" gets a show/hide toggle
 *  - as="textarea" renders a textarea instead of an input
 * Used by Login, Register and CreatePost.
 */
export default function AuthField({ label, icon: Icon, type = 'text', as, hint, children, ...props }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  const isArea = as === 'textarea'

  return (
    <label className="pe-field">
      <span className="pe-field__label">
        {label}
        {props.required && <i className="pe-req" aria-hidden="true"> *</i>}
      </span>
      <span className={`pe-input ${isArea ? 'pe-input--area' : ''}`}>
        {Icon && <Icon size={18} strokeWidth={1.9} className="pe-input__icon" />}
        {isArea
          ? <textarea {...props} />
          : <input type={isPassword && show ? 'text' : type} {...props} />}
        {isPassword && (
          <button
            type="button"
            className="pe-input__toggle"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
      {children}
      {hint && <span className="pe-field__hint">{hint}</span>}
    </label>
  )
}