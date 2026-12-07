// Edits future deadlines embedded in a handover.
import { Plus, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'

const emptyDeadline = () => ({ title: '', date: '', description: '' })

export default function DeadlineList({ items, onChange }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item))
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <section key={item.id || `deadline-${index}`} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800">Deadline {index + 1}</h3><button type="button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove deadline ${index + 1}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Title" required maxLength={160} value={item.title} onChange={(event) => update(index, 'title', event.target.value)} />
            <Input label="Date" type="date" required value={item.date || ''} onChange={(event) => update(index, 'date', event.target.value)} />
            <div className="sm:col-span-2"><Textarea label="Description" rows={2} maxLength={1000} value={item.description || ''} onChange={(event) => update(index, 'description', event.target.value)} /></div>
          </div>
        </section>
      ))}
      <Button variant="secondary" size="sm" onClick={() => onChange([...items, emptyDeadline()])}><Plus size={15} /> Add upcoming deadline</Button>
    </div>
  )
}
