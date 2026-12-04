import { MAX_FILE_BYTES } from '../config/documents'

export function validateDocument(file: File): string | null {
  if (!/\.(pdf|doc|docx)$/i.test(file.name))
    return `${file.name}: only PDF, DOC, and DOCX files are supported.`
  if (file.size === 0) return `${file.name}: empty files cannot be uploaded.`
  if (file.size > MAX_FILE_BYTES) return `${file.name}: each file must be 25 MB or smaller.`
  return null
}

export function fileIdentity(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`
}
