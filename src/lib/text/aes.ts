const SALT_LENGTH = 16
const IV_LENGTH = 12
const ITERATIONS = 100_000

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function subtle(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Шифрование недоступно в этом браузере')
  }
  return globalThis.crypto.subtle
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value.trim())
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

function join(parts: Uint8Array<ArrayBuffer>[]): Uint8Array<ArrayBuffer> {
  const total = parts.reduce((sum, part) => sum + part.length, 0)
  const result = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    result.set(part, offset)
    offset += part.length
  }
  return result
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const crypto = subtle()
  const base = await crypto.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

/** Шифрует текст паролем. Результат — base64: соль + IV + шифротекст. */
export async function encryptText(text: string, password: string): Promise<string> {
  if (!password) throw new Error('Введите пароль')
  subtle()
  const crypto = globalThis.crypto
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH))
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH))
  const key = await deriveKey(password, salt)
  const encrypted = await subtle().encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(text),
  )
  return toBase64(join([salt, iv, new Uint8Array(encrypted)]))
}

export async function decryptText(payload: string, password: string): Promise<string> {
  if (!password) throw new Error('Введите пароль')
  let bytes: Uint8Array
  try {
    bytes = fromBase64(payload)
  } catch {
    throw new Error('Повреждённые данные: ожидается base64')
  }
  if (bytes.length <= SALT_LENGTH + IV_LENGTH) {
    throw new Error('Повреждённые данные: слишком короткий текст')
  }
  const salt = bytes.slice(0, SALT_LENGTH)
  const iv = bytes.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH)
  const body = bytes.slice(SALT_LENGTH + IV_LENGTH)
  const key = await deriveKey(password, salt)
  try {
    const decrypted = await subtle().decrypt({ name: 'AES-GCM', iv }, key, body)
    return decoder.decode(decrypted)
  } catch {
    throw new Error('Неверный пароль или повреждённые данные')
  }
}
