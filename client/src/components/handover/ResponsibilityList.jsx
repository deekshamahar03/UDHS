// Edits the handover's repeatable responsibility entries.
import { Plus, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Textarea from '../ui/Textarea'

const emptyResponsibility = () => ({ title: '', description: '', frequency: 'adhoc', priority: 'medium' })

export default function ResponsibilityList({ items, onChange }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item))
  const remove = (index) => onChange(items.filter((_, itemIndex) => itemIndex !== index))
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <section key={item.id || `responsibility-${index}`} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800">Responsibility {index + 1}</h3><button type="button" onClick={() => remove(index)} aria-label={`Remove responsibility ${index + 1}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Title" required maxLength={160} value={item.title} onChange={(event) => update(index, 'title', event.target.value)} />
            <Select label="Frequency" value={item.frequency} onChange={(event) => update(index, 'frequency', event.target.value)}>
              {['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'adhoc'].map((value) => <option key={value} value={value}>{value === 'adhoc' ? 'As needed' : value}</option>)}
            </Select>
            <Select label="Priority" value={item.priority} onChange={(event) => update(index, 'priority', event.target.value)}>
              {['low', 'medium', 'high'].map((value) => <option key={value} value={value}>{value}</option>)}
            </Select>
            <Textarea label="Description" rows={2} maxLength={2000} value={item.description} onChange={(event) => update(index, 'description', event.target.value)} />
          </div>
        </section>
      ))}
      <Button variant="secondary" size="sm" onClick={() => onChange([...items, emptyResponsibility()])}><Plus size={15} /> Add responsibility</Button>
    </div>
  )
}
