import { FileText } from 'lucide-react'

export function FileBadge({ filename }: { filename: string }) {
  const isPdf = filename.toLowerCase().endsWith('.pdf')
  return (
    <span
      aria-hidden="true"
      className={`grid size-8 shrink-0 place-items-center rounded-md ${isPdf ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-600'}`}
    >
      <FileText size={21} strokeWidth={1.5} />
    </span>
  )
}
