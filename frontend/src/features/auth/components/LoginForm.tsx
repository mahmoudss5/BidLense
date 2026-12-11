import { Button } from '../../../shared/components/Button'
import { TextField } from '../../../shared/components/TextField'
import { TextLinkButton } from '../../../shared/components/TextLinkButton'
import { useLogin } from '../hooks/useLogin'
import { PasswordField } from '../../../shared/components/PasswordField'

interface LoginFormProps {
  onContactAdministrator: () => void
}

export function LoginForm({ onContactAdministrator }: LoginFormProps) {
  const { email, password, setEmail, setPassword, error, isSubmitting, handleSubmit } = useLogin()

  return (
    <>
      <form
        className="mt-10.5 flex flex-col gap-6"
        onSubmit={handleSubmit}
        aria-label="Sign in"
        aria-busy={isSubmitting}
      >
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="name@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isSubmitting}
          required
        />
        <PasswordField
          name="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={isSubmitting}
          required
        />
        {error && (
          <p
            className="-my-0.5 rounded-control border border-danger-border bg-danger-soft px-3.5 py-3 text-sm leading-normal text-danger"
            role="alert"
          >
            {error}
          </p>
        )}
        <Button type="submit" isLoading={isSubmitting} className="mt-1.5 w-full">
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <div className="mt-8 flex flex-wrap gap-x-2 gap-y-1 border-t border-border pt-6 text-sm leading-[1.6] text-muted">
        <span>Need an account?</span>
        <TextLinkButton onClick={onContactAdministrator}>Contact your administrator</TextLinkButton>
      </div>
    </>
  )
}
