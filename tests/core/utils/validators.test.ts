import { describe, expect, it } from 'vitest'
import { checkFile, FILE_RULES, maxMegabytes } from '~/core/utils/file-rules'
import { isAlgerianMobile, isEmail, isOtp, isStrongPassword } from '~/core/utils/validators'

describe('validators', () => {
  it('accepts Algerian mobiles in every format', () => {
    for (const phone of ['0551234567', '+213 551 23 45 67', '00213-661234567', '0771234567']) {
      expect(isAlgerianMobile(phone), phone).toBe(true)
    }
    expect(isAlgerianMobile('0451234567')).toBe(false)
  })

  it('checks email, password and otp', () => {
    expect(isEmail(' a@b.dz ')).toBe(true)
    expect(isEmail('a@b')).toBe(false)
    expect(isStrongPassword('12345678')).toBe(false)
    expect(isStrongPassword('abc12345')).toBe(true)
    expect(isOtp('123456')).toBe(true)
    expect(isOtp('12345a')).toBe(false)
  })
})

describe('file rules', () => {
  it('checks extension then size', () => {
    expect(checkFile(FILE_RULES.documents, { name: 'id.PDF', size: 100 })).toBe('ok')
    expect(checkFile(FILE_RULES.documents, { name: 'id.exe', size: 100 })).toBe('badExtension')
    expect(checkFile(FILE_RULES.images, { name: 'a.png', size: 6 * 1024 * 1024 })).toBe('tooLarge')
    expect(maxMegabytes(FILE_RULES.audienceDocuments)).toBe(10)
  })
})
