import { useOutletContext } from 'react-router-dom'

export interface AdminLayoutContext {
  openGuidelines: () => void
}

export function useAdminLayout() {
  return useOutletContext<AdminLayoutContext>()
}
