export function describePdfError(error: unknown): string {
  const name = error instanceof Error ? error.name : ''
  const message = error instanceof Error ? error.message : String(error)
  if (name === 'PasswordException' || /password/i.test(message)) {
    return 'PDF защищён паролем — снимите пароль и попробуйте снова.'
  }
  if (name === 'InvalidPDFException' || /invalid pdf/i.test(message)) {
    return 'Файл повреждён или это не PDF.'
  }
  if (/encrypted/i.test(message)) {
    return 'PDF защищён паролем — снимите пароль и попробуйте снова.'
  }
  return 'Не удалось обработать PDF. Попробуйте другой файл.'
}
