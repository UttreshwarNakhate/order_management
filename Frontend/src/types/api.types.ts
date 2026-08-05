export interface ApiError {
  message: string
  status: number | null
  code?: string
  fieldErrors?: Record<string, string>
}
