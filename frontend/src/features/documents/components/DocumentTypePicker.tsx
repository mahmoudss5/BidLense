import { useId } from 'react'
import { documentTypes } from '../config/documents'
import type { DocumentType } from '../interfaces/document'

interface DocumentTypePickerProps {
  value: DocumentType
  onChange: (type: DocumentType) => void
  disabled: boolean
}

export function DocumentTypePicker({ value, onChange, disabled }: DocumentTypePickerProps) {
  const name = useId()
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-3 text-sm font-semibold text-ink">Document type</legend>
      <div className="space-y-3.5">
        {documentTypes.map((option) => (
          <label key={option.value} className="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>
              <span className="block text-sm font-semibold text-ink">{option.label}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
