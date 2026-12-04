import { useState } from 'react'
import { BrandLogo } from '../../../shared/components/BrandLogo'
import { LoginBrandPanel } from '../components/LoginBrandPanel'
import { LoginFooter } from '../components/LoginFooter'
import { LoginForm } from '../components/LoginForm'
import { LoginHeading } from '../components/LoginHeading'
import { LoginHelpDialog } from '../components/LoginHelpDialog'

export function LoginPage() {
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  return (
    <main className="min-h-svh auth:grid auth:grid-cols-[56%_44%] auth:p-2 desktop:grid-cols-[54%_46%]">
      <section
        className="flex min-h-svh flex-col px-6 py-7 max-[381px]:px-4.5 max-[381px]:py-6 auth:min-h-0 auth:p-7 desktop:p-[clamp(1.5rem,3vw,3rem)] desktop:pr-[clamp(2rem,4vw,4rem)]"
        aria-label="Workspace sign in"
      >
        <BrandLogo />
        <div className="m-auto w-full max-w-100 py-16 wide:max-w-108">
          <LoginHeading />
          <LoginForm onContactAdministrator={() => setIsHelpOpen(true)} />
        </div>
        <LoginFooter onHelp={() => setIsHelpOpen(true)} />
      </section>
      <LoginBrandPanel />
      <LoginHelpDialog isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </main>
  )
}
