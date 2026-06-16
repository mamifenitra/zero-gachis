export default function Badge({ children, variant = 'gray', className = '', ...props }) {
  const variants = {
    gray: 'badge-gray',
    green: 'badge-green',
    red: 'badge-red',
    blue: 'badge-blue',
    amber: 'badge-amber',
    success: 'badge-success',
    warning: 'badge-warning',
    info: 'badge-info',
    outline: 'badge-outline',
    purple: 'badge-purple',
  }

  return (
    <span
      className={`badge ${variants[variant] || variants.gray} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}