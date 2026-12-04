import { CircleAlert, CircleCheck, CircleDashed, LoaderCircle, TriangleAlert } from 'lucide-react'
import type { DocumentStatus } from '../interfaces/document'

const statuses = {
  uploaded: { label: 'Uploaded', icon: CircleDashed, classes: 'bg-slate-100 text-slate-600' },
  processing: { label: 'Processing', icon: LoaderCircle, classes: 'bg-sky-50 text-sky-700' },
  needs_review: {
    label: 'Needs review',
    icon: TriangleAlert,
    classes: 'bg-amber-50 text-amber-800',
  },
  ready: { label: 'Ready', icon: CircleCheck, classes: 'bg-emerald-50 text-emerald-700' },
  failed: { label: 'Failed', icon: CircleAlert, classes: 'bg-red-50 text-red-700' },
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const { label, icon: Icon, classes } = statuses[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <Icon size={14} aria-hidden="true" />
      {label}
    </span>
  )
}
