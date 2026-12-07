// Edits dependencies and reminds users not to enter passwords or secrets.
import { Plus, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Textarea from '../ui/Textarea'
import Alert from '../ui/Alert'

const emptyDependency = () => ({ name: '', type: 'system', description: '', accessInfo: '', criticality: 'medium' })

export default function DependencyList({ items, onChange }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item))
  return (
    <div className="space-y-4">
      <Alert variant="warning" title="Do not store passwords or secrets">Describe who to contact or where to request access instead.</Alert>
      {items.map((item, index) => (
        <section key={item.id || `dependency-${index}`} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800">Dependency {index + 1}</h3><button type="button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove dependency ${index + 1}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name" required maxLength={160} value={item.name} onChange={(event) => update(index, 'name', event.target.value)} />
            <Select label="Type" value={item.type} onChange={(event) => update(index, 'type', event.target.value)}>
              {['system', 'vendor', 'team', 'approval', 'tool', 'other'].map((value) => <option key={value} value={value}>{value}</option>)}
            </Select>
            <Select label="Criticality" value={item.criticality} onChange={(event) => update(index, 'criticality', event.target.value)}>
              {['low', 'medium', 'high'].map((value) => <option key={value} value={value}>{value}</option>)}
            </Select>
            <Textarea label="Description" rows={2} maxLength={2000} value={item.description} onChange={(event) => update(index, 'description', event.target.value)} />
            <div className="sm:col-span-2"><Textarea label="How to request access" rows={2} maxLength={1000} helperText="Never enter a password, token, or private key." value={item.accessInfo} onChange={(event) => update(index, 'accessInfo', event.target.value)} /></div>
          </div>
        </section>
      ))}
      <Button variant="secondary" size="sm" onClick={() => onChange([...items, emptyDependency()])}><Plus size={15} /> Add dependency</Button>
    </div>
  )
}
