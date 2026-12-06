// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { decryptText, encryptText } from './aes'

describe('AES-GCM', () => {
  it('шифрует и расшифровывает текст', async () => {
    const payload = await encryptText('Секретное сообщение', 'пароль-123')
    expect(payload).not.toContain('Секретное')
    await expect(decryptText(payload, 'пароль-123')).resolves.toBe('Секретное сообщение')
  })

  it('даёт разный шифротекст при повторном вызове', async () => {
    const first = await encryptText('текст', 'пароль')
    const second = await encryptText('текст', 'пароль')
    expect(first).not.toBe(second)
  })

  it('не расшифровывает неверным паролем', async () => {
    const payload = await encryptText('текст', 'правильный')
    await expect(decryptText(payload, 'неправильный')).rejects.toThrow('Неверный пароль')
  })

  it('требует пароль', async () => {
    await expect(encryptText('текст', '')).rejects.toThrow('Введите пароль')
  })

  it('сообщает о повреждённых данных', async () => {
    await expect(decryptText('не-base64', 'пароль')).rejects.toThrow('Повреждённые данные')
  })
})
