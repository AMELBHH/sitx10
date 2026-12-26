import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import CallPage from '~/pages/verification/call.vue'

const agora = vi.hoisted(() => {
  const state = {
    cameras: [] as { deviceId: string }[],
    facing: 'user' as string | undefined,
  }
  const camera = {
    play: vi.fn(),
    stop: vi.fn(),
    close: vi.fn(),
    setEnabled: vi.fn(async () => undefined),
    setDevice: vi.fn(async () => undefined),
    getMediaStreamTrack: () => ({ getSettings: () => ({ facingMode: state.facing }) }),
  }
  const mic = { close: vi.fn(), setEnabled: vi.fn(async () => undefined) }
  const client = {
    on: vi.fn(),
    join: vi.fn(async () => 1),
    publish: vi.fn(async () => undefined),
    leave: vi.fn(async () => undefined),
    removeAllListeners: vi.fn(),
    subscribe: vi.fn(async () => undefined),
  }
  const sdk = {
    createClient: () => client,
    createMicrophoneAndCameraTracks: async () => [mic, camera],
    getCameras: async () => state.cameras,
  }
  return { state, camera, sdk }
})

vi.mock('agora-rtc-sdk-ng', () => ({ default: agora.sdk }))

const mountCall = async () => {
  useVerificationStore().call = { appId: 'app', channel: 'meeting_1', token: 'token', uid: 7 }
  const wrapper = await mountSuspended(CallPage)
  await flushPromises()
  const flipButton = () => wrapper.find(`button[aria-label="${wrapper.vm.$t('callFlip')}"]`)
  return { wrapper, flipButton }
}

describe('verification call page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    agora.state.cameras = [{ deviceId: 'front' }, { deviceId: 'back' }]
    agora.state.facing = 'user'
  })

  it('flips between the front and back camera and mirrors only the front view', async () => {
    const { wrapper, flipButton } = await mountCall()
    expect(agora.camera.play).toHaveBeenLastCalledWith(expect.anything(), { mirror: true })

    await flipButton().trigger('click')
    await flushPromises()
    expect(agora.camera.setDevice).toHaveBeenLastCalledWith({ facingMode: 'environment' })
    expect(agora.camera.play).toHaveBeenLastCalledWith(expect.anything(), { mirror: false })

    await flipButton().trigger('click')
    await flushPromises()
    expect(agora.camera.setDevice).toHaveBeenLastCalledWith({ facingMode: 'user' })
    expect(agora.camera.play).toHaveBeenLastCalledWith(expect.anything(), { mirror: true })
    wrapper.unmount()
  })

  it('starts from the back camera when the phone opened it first', async () => {
    agora.state.facing = 'environment'
    const { wrapper, flipButton } = await mountCall()
    expect(agora.camera.play).toHaveBeenLastCalledWith(expect.anything(), { mirror: false })

    await flipButton().trigger('click')
    await flushPromises()
    expect(agora.camera.setDevice).toHaveBeenLastCalledWith({ facingMode: 'user' })
    wrapper.unmount()
  })

  it('hides the flip button on a device with one camera', async () => {
    agora.state.cameras = [{ deviceId: 'webcam' }]
    const { wrapper, flipButton } = await mountCall()
    expect(flipButton().exists()).toBe(false)
    wrapper.unmount()
  })

  it('keeps the current camera and explains when the other one cannot open', async () => {
    agora.camera.setDevice.mockRejectedValueOnce(new Error('NotReadableError'))
    const { wrapper, flipButton } = await mountCall()

    await flipButton().trigger('click')
    await flushPromises()
    expect(useSnackbar().current.value?.text).toBe(wrapper.vm.$t('callFlipFailed'))
    expect(agora.camera.play).toHaveBeenCalledTimes(1)

    await flipButton().trigger('click')
    await flushPromises()
    expect(agora.camera.setDevice).toHaveBeenLastCalledWith({ facingMode: 'environment' })
    wrapper.unmount()
  })
})
