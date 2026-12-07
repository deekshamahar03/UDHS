// Provides the shared white surface used by dashboard sections and forms.
export default function Card({ children, className = '', ...props }) {
  return <section className={`min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-card ${className}`} {...props}>{children}</section>
}
