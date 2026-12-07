// Renders an accessible horizontal tab selector.
export default function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div role="tablist" className={`flex gap-1 overflow-x-auto border-b border-slate-200 ${className}`}>
      {tabs.map((tab) => {
        const key = typeof tab === 'string' ? tab : tab.value
        const label = typeof tab === 'string' ? tab : tab.label
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active === key}
            onClick={() => onChange(key)}
            className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition ${active === key ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
