import { afterEach, describe, expect, it, vi } from 'vitest'
import { resizeImage } from '~/core/files/resize-image'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('resizeImage', () => {
  it('keeps the original photo when the browser cannot decode it', async () => {
    vi.stubGlobal('createImageBitmap', () => Promise.reject(new Error('unsupported image')))
    const photo = new File([new Uint8Array(10)], 'photo.heic', { type: 'image/heic' })

    await expect(resizeImage(photo)).resolves.toBe(photo)
  })
})
