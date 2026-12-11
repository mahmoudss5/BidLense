import { SelectField } from '../../../shared/components/SelectField'
import { SettingsCard } from './SettingsCard'

export function Preferences() {
  return (
    <SettingsCard
      title="Preferences"
      description="Workspace defaults for language and time zone."
      className="grow"
    >
      <fieldset className="mt-5 space-y-4" disabled>
        <SelectField label="Language" showLabel name="language" defaultValue="en">
          <option value="en">English</option>
          <option value="ar">Arabic</option>
        </SelectField>
        <div>
          <SelectField
            label="Time zone"
            showLabel
            name="time_zone"
            defaultValue="Africa/Cairo"
            aria-describedby="settings-time-zone-help"
          >
            <option value="Africa/Cairo">Africa/Cairo</option>
            <option value="UTC">UTC</option>
          </SelectField>
          <p id="settings-time-zone-help" className="mt-2 text-sm text-muted">
            Used for dates and times across your workspace.
          </p>
        </div>
      </fieldset>
    </SettingsCard>
  )
}
