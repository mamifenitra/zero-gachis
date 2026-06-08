export default function Input({ 
  label, 
  error, 
  className = '', 
  ...props 
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`
          w-full px-3.5 py-2.5 text-sm
          border rounded-lg outline-none
          bg-white text-stone-900 placeholder-stone-400
          transition-all duration-150
          ${error 
            ? 'border-red-400 focus:ring-2 focus:ring-red-300' 
            : 'border-stone-300 focus:border-green-600 focus:ring-2 focus:ring-green-100'
          }
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-red-500 text-xs mt-1">{error}</p>
      )}
    </div>
  )
}