// Displays a handover lifecycle status using the shared status palette.
import Badge from '../ui/Badge'

export default function StatusBadge({ status }) {
  return <Badge value={status || 'draft'} />
}
