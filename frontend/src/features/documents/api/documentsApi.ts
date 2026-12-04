import { addDocument, getDocumentFile, getDocuments } from './documentStore'

// Frontend-only adapter. Replace this boundary with HTTP calls when document APIs exist.
export const documentsApi = {
  list: getDocuments,
  upload: addDocument,
  download: getDocumentFile,
}
