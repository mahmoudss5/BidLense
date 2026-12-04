export interface ApiValidationIssue {
  loc: Array<string | number>
  msg: string
  type: string
}

export interface ApiErrorResponse {
  detail?: string | ApiValidationIssue[]
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: BodyInit
  accessToken?: string
}
