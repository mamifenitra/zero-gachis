export default function Badge({ children, variant = 'gray', className = '', ...props }) {
  const variants = {
    gray: 'bg-stone-100 text-stone-600',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-800',
    amber: 'bg-amber-100 text-amber-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-amber-100 text-amber-800',
    info: 'bg-blue-100 text-blue-800',
    outline: 'bg-white border border-stone-200 text-stone-600',
    purple: 'bg-purple-100 text-purple-800',
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${variants[variant] || variants.gray} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}