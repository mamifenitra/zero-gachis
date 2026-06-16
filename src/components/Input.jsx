export default function Input({ 
  label, 
  error, 
  className = '', 
  ...props 
}) {
  return (
    <div className="input-wrapper">
      {label && (
        <label className="input-label">
          {label}
        </label>
      )}
      <input
        className={`input-element ${error ? 'error' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="input-error-msg">{error}</p>
      )}
    </div>
  )
}