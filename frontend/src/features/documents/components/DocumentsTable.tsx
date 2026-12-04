import { SelectionCheckbox } from '../../../shared/components/SelectionCheckbox'
import type { DocumentRecord } from '../interfaces/document'
import { DocumentRow } from './DocumentRow'

interface DocumentsTableProps {
  documents: DocumentRecord[]
  selected: number[]
  onToggle: (id: number) => void
  onToggleAll: () => void
  onView: (document: DocumentRecord) => void
}

export function DocumentsTable({
  documents,
  selected,
  onToggle,
  onToggleAll,
  onView,
}: DocumentsTableProps) {
  return (
    <div className="relative overflow-x-auto rounded-lg border border-border/70">
      <table className="w-full min-w-[49rem] border-collapse text-left">
        <caption className="sr-only">Tender document library</caption>
        <thead className="bg-primary/7 text-xs font-semibold text-ink">
          <tr>
            <th scope="col" className="py-2 pr-1 pl-4">
              <SelectionCheckbox
                label="Select all documents on this page"
                checked={documents.length > 0 && selected.length === documents.length}
                indeterminate={selected.length > 0 && selected.length < documents.length}
                onChange={onToggleAll}
              />
            </th>
            <th scope="col" className="py-2 pr-4">
              Document name
            </th>
            <th scope="col" className="py-2 pr-4">
              Type
            </th>
            <th scope="col" className="py-2 pr-4">
              Uploaded
            </th>
            <th scope="col" className="py-2 pr-4">
              Status
            </th>
            <th scope="col" className="py-2 pr-4">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {documents.map((document) => (
            <DocumentRow
              key={document.id}
              document={document}
              isSelected={selected.includes(document.id)}
              onToggle={() => onToggle(document.id)}
              onView={() => onView(document)}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
