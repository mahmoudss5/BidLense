export interface UserSettings {
  full_name: string
  email: string
  role: string
  status: string
  member_since: string
  added_by: string | null
}

export interface AccountSettingsUpdate {
  full_name?: string
}

export interface PasswordChangeRequest {
  old_password: string
  password: string
}

export interface SettingsFeedback {
  message: string
  error?: boolean
}
