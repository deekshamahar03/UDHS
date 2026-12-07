// Edits the handover's repeatable key contact entries.
import { Plus, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'

const emptyContact = () => ({ name: '', role: '', organization: '', email: '', phone: '', relationship: '', notes: '' })

export default function ContactList({ items, onChange }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item))
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <section key={item.id || `contact-${index}`} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800">Contact {index + 1}</h3><button type="button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove contact ${index + 1}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name" required maxLength={120} value={item.name} onChange={(event) => update(index, 'name', event.target.value)} />
            <Input label="Role" maxLength={120} value={item.role} onChange={(event) => update(index, 'role', event.target.value)} />
            <Input label="Organization" maxLength={120} value={item.organization} onChange={(event) => update(index, 'organization', event.target.value)} />
            <Input label="Relationship" maxLength={120} value={item.relationship} onChange={(event) => update(index, 'relationship', event.target.value)} />
            <Input label="Email" type="email" value={item.email} onChange={(event) => update(index, 'email', event.target.value)} />
            <Input label="Phone" type="tel" maxLength={30} value={item.phone} onChange={(event) => update(index, 'phone', event.target.value)} />
            <div className="sm:col-span-2"><Textarea label="Notes" rows={2} maxLength={1000} value={item.notes} onChange={(event) => update(index, 'notes', event.target.value)} /></div>
          </div>
        </section>
      ))}
      <Button variant="secondary" size="sm" onClick={() => onChange([...items, emptyContact()])}><Plus size={15} /> Add contact</Button>
    </div>
  )
}
