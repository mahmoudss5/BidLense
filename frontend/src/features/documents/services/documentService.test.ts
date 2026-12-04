import 'fake-indexeddb/auto'
import { File as NativeFile } from 'node:buffer'
import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DocumentFilters } from '../interfaces/document'
import { documentService } from './documentService'
import { validateDocument } from './documentValidation'

const filters: DocumentFilters = { search: '', sort: 'newest', page: 1, page_size: 5 }
const uploader = { id: 51, full_name: 'Preview Administrator' }
const createFile = (name = 'New tender.pdf') =>
  new NativeFile(['%PDF-1.7 preview'], name, { type: 'application/pdf' }) as unknown as File

function readText(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.readAsText(blob)
  })
}

describe('frontend-only document service', () => {
  beforeEach(() => {
    vi.stubGlobal('indexedDB', new IDBFactory())
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        throw new Error('Document requests must stay in the browser')
      }),
    )
  })

  it('provides paginated sample metadata without making HTTP requests', async () => {
    const page = await documentService.list(filters, uploader.id)
    expect(page.items).toHaveLength(5)
    expect(page.total).toBe(8)
    expect(page.counts).toEqual({ all: 8, needs_review: 2, processing: 1 })
    expect(page.items.every((record) => record.source === 'sample')).toBe(true)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('combines case-insensitive search, document type, and status filters', async () => {
    const page = await documentService.list(
      {
        ...filters,
        search: 'SPECIFICATIONS',
        document_type: 'tender_document',
        status: 'needs_review',
      },
      uploader.id,
    )
    expect(page.total).toBe(1)
    expect(page.items[0].filename).toBe('Technical specifications.pdf')
  })

  it('supports oldest-first ordering and the next page', async () => {
    const oldest = await documentService.list({ ...filters, sort: 'oldest' }, uploader.id)
    expect(oldest.items[0].filename).toBe('Site delivery schedule.docx')
    const next = await documentService.list({ ...filters, page: 2 }, uploader.id)
    expect(next.items).toHaveLength(3)
    expect(next.items[0].filename).toBe('Supplier commercial offer.pdf')
  })

  it('clamps an out-of-range page to the last available page', async () => {
    const page = await documentService.list({ ...filters, page: 99 }, uploader.id)
    expect(page.page).toBe(2)
    expect(page.items).toHaveLength(3)
    const empty = await documentService.list(
      { ...filters, page: 99, search: 'No matching document' },
      uploader.id,
    )
    expect(empty.page).toBe(1)
    expect(empty.items).toEqual([])
  })

  it('persists a local file and its metadata independently of a page query', async () => {
    const file = createFile()
    const result = await documentService.upload({
      files: [file],
      documentType: 'tender_document',
      uploader,
    })
    expect(result.failures).toEqual([])
    expect(result.uploaded[0]).toMatchObject({
      filename: file.name,
      source: 'local',
      status: 'uploaded',
      uploaded_by_name: uploader.full_name,
    })
    const page = await documentService.list({ ...filters, search: file.name }, uploader.id)
    expect(page.total).toBe(1)
    const original = await documentService.download(page.items[0].id, uploader.id)
    expect(original.size).toBe(file.size)
    expect(await original.text()).toBe('%PDF-1.7 preview')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('isolates browser libraries by the signed-in account', async () => {
    await documentService.upload({
      files: [createFile()],
      documentType: 'tender_document',
      uploader,
    })
    expect((await documentService.list(filters, uploader.id)).total).toBe(9)
    expect((await documentService.list(filters, 99)).total).toBe(8)
    await expect(documentService.download(9, 99)).rejects.toThrow('Sample documents')
  })

  it('does not pretend that sample records contain original files', async () => {
    await documentService.list(filters, uploader.id)
    await expect(documentService.download(1, uploader.id)).rejects.toThrow('Sample documents')
  })

  it('retains valid files when another selected file is rejected', async () => {
    const invalid = createFile('notes.txt')
    const result = await documentService.upload({
      files: [createFile(), invalid],
      documentType: 'priced_offer',
      uploader,
    })
    expect(result.uploaded).toHaveLength(1)
    expect(result.failures).toHaveLength(1)
    expect(result.failures[0].file).toBe(invalid)
    expect((await documentService.list(filters, uploader.id)).total).toBe(9)
  })

  it('validates empty files, unsupported types, size, and batch count', async () => {
    expect(validateDocument(new File([], 'empty.pdf'))).toContain('empty files')
    expect(validateDocument(createFile('notes.exe'))).toContain('PDF, DOC, and DOCX')
    const oversized = createFile()
    Object.defineProperty(oversized, 'size', { value: 25 * 1024 * 1024 + 1 })
    expect(validateDocument(oversized)).toContain('25 MB')
    await expect(
      documentService.upload({
        files: Array.from({ length: 6 }, () => createFile()),
        documentType: 'tender_document',
        uploader,
      }),
    ).rejects.toThrow('up to 5')
  })

  it('exports all matching rows across pages, or only selected rows', async () => {
    const all = await readText(await documentService.export(filters, [], uploader.id))
    expect(all.trim().split('\r\n')).toHaveLength(9)
    const selected = await readText(await documentService.export(filters, [1, 2], uploader.id))
    expect(selected).toContain('Station supply tender.pdf')
    expect(selected).toContain('Technical specifications.pdf')
    expect(selected).not.toContain('Offer option A.docx')
  })

  it('escapes spreadsheet formulas and quotes in exported filenames', async () => {
    await documentService.upload({
      files: [createFile('=danger,"name".pdf')],
      documentType: 'tender_document',
      uploader,
    })
    const csv = await readText(
      await documentService.export({ ...filters, search: '=danger' }, [], uploader.id),
    )
    expect(csv).toContain('"\'=danger,""name"".pdf"')
  })
})
