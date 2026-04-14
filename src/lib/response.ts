export function success<T>(data: T) {
  return { success: true as const, data }
}

export function failure(code: string, message: string, details?: Record<string, unknown>) {
  const error = details
    ? { code, message, details }
    : { code, message }
  return {
    success: false as const,
    error
  }
}
