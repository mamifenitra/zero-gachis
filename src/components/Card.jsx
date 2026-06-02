export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`bg-white rounded-xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-2 p-5 border border-gray-100 hover:border-primary-200 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
