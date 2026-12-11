import { createSampleDocuments } from '../data/sampleDocuments'
import type { DocumentRecord, DocumentType } from '../interfaces/document'

// The document service owns this browser-only persistence detail.
interface StoredDocument {
  ownerId: number
  record: DocumentRecord
}

function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('bidlens-document-preview', 1)
    request.onupgradeneeded = () => {
      const metadata = request.result.createObjectStore('documents', {
        keyPath: ['ownerId', 'record.id'],
      })
      metadata.createIndex('owner', 'ownerId')
      request.result.createObjectStore('files', { keyPath: ['ownerId', 'id'] })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(new Error('Browser storage is unavailable. Allow local storage to use this preview.'))
  })
}

export async function getDocuments(ownerId: number): Promise<DocumentRecord[]> {
  const db = await openStore()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('documents', 'readwrite')
    const store = transaction.objectStore('documents')
    const request = store.index('owner').getAll(ownerId)
    let records: DocumentRecord[] = []
    request.onsuccess = () => {
      records = (request.result as StoredDocument[]).map((item) => item.record)
      if (!records.length) {
        records = createSampleDocuments()
        records.forEach((record) => store.put({ ownerId, record }))
      }
    }
    transaction.oncomplete = () => {
      db.close()
      resolve(records)
    }
    transaction.onerror = () => {
      db.close()
      reject(new Error('Could not read the browser document library. Please try again.'))
    }
  })
}

export async function addDocument(
  file: File,
  type: DocumentType,
  uploader: { id: number; full_name: string },
): Promise<DocumentRecord> {
  await getDocuments(uploader.id)
  const db = await openStore()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['documents', 'files'], 'readwrite')
    const store = transaction.objectStore('documents')
    const request = store.index('owner').getAll(uploader.id)
    let record: DocumentRecord
    request.onsuccess = () => {
      const records = request.result as StoredDocument[]
      record = {
        id: Math.max(0, ...records.map((item) => item.record.id)) + 1,
        filename: file.name,
        content_type: file.type,
        size_bytes: file.size,
        document_type: type,
        status: 'uploaded',
        uploaded_at: new Date().toISOString(),
        uploaded_by_id: uploader.id,
        uploaded_by_name: uploader.full_name,
        source: 'local',
      }
      store.put({ ownerId: uploader.id, record })
      transaction.objectStore('files').put({ ownerId: uploader.id, id: record.id, file })
    }
    transaction.oncomplete = () => {
      db.close()
      resolve(record)
    }
    transaction.onerror = () => {
      db.close()
      reject(new Error('Could not save this file. Your browser storage may be full.'))
    }
  })
}

export async function getDocumentFile(id: number, ownerId: number): Promise<Blob> {
  const db = await openStore()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('files', 'readonly')
    const request = transaction.objectStore('files').get([ownerId, id])
    request.onsuccess = () => {
      const result = request.result as { file: Blob } | undefined
      if (result?.file) resolve(result.file)
      else
        reject(
          new Error(
            'Sample documents do not include an original file. Add a document to download it.',
          ),
        )
    }
    transaction.oncomplete = () => db.close()
    transaction.onerror = () => {
      db.close()
      reject(new Error('Could not read this document from browser storage.'))
    }
  })
}
