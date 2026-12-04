import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'

export function UploadGuidelinesDialog({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  return (
    <Modal title="Upload guidelines" isOpen={isOpen} onClose={onClose}>
      <div className="space-y-4 text-sm leading-relaxed text-muted">
        <p>
          Choose PDF, DOC, or DOCX files, up to 25 MB each. You can add up to 5 documents at a time.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="font-semibold text-ink">Tender document:</strong> requirements and
            technical specifications.
          </li>
          <li>
            <strong className="font-semibold text-ink">Priced offer:</strong> supplier quotations
            and pricing.
          </li>
          <li>
            <strong className="font-semibold text-ink">Purchase order:</strong> confirmed orders and
            quantities.
          </li>
        </ul>
        <div className="rounded-lg border border-primary/15 bg-primary/5 p-4">
          <p className="font-semibold text-primary">Frontend preview</p>
          <p className="mt-1">
            The library starts with labeled sample documents. Your files stay in this browser and
            are not sent to a server. New files are marked Uploaded; document processing is not
            simulated.
          </p>
        </div>
        <p>
          Sample records have no original file to download. Your own files can be downloaded again
          from their details.
        </p>
      </div>
      <Button className="mt-6 w-full" onClick={onClose}>
        Got it
      </Button>
    </Modal>
  )
}
