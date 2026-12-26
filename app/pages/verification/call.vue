<script setup lang="ts">
import {
  mdiCamera,
  mdiCameraFlip,
  mdiCameraOff,
  mdiMicrophone,
  mdiMicrophoneOff,
  mdiPhoneHangup,
} from '@mdi/js'
import type {
  IAgoraRTCClient,
  IAgoraRTCRemoteUser,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
} from 'agora-rtc-sdk-ng'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { AuthRoutes } from '~/features/auth/auth.routes'
import { useVerificationStore } from '~/features/verification/stores/verification.store'

type CallPhase = 'connecting' | 'waiting' | 'live'
type CameraFacing = 'user' | 'environment'

const { t } = useI18n()
const snackbar = useSnackbar()
const verification = useVerificationStore()

const phase = ref<CallPhase>('connecting')
const micOn = ref(true)
const cameraOn = ref(true)
const facing = ref<CameraFacing>('user')
const canFlip = ref(false)
const flipping = ref(false)
const remoteView = ref<HTMLElement | null>(null)
const localView = ref<HTMLElement | null>(null)

let client: IAgoraRTCClient | null = null
let mic: IMicrophoneAudioTrack | null = null
let camera: ICameraVideoTrack | null = null
let leaving = false

const isPermissionError = (error: unknown) =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === 'PERMISSION_DENIED'

const facingOf = (track: ICameraVideoTrack): CameraFacing =>
  track.getMediaStreamTrack().getSettings().facingMode === 'environment' ? 'environment' : 'user'

const playLocal = (track: ICameraVideoTrack) => {
  if (localView.value) {
    track.play(localView.value, { mirror: facing.value === 'user' })
  }
}

const release = async () => {
  mic?.close()
  camera?.close()
  mic = null
  camera = null
  const current = client
  client = null
  if (current) {
    current.removeAllListeners()
    await current.leave().catch(() => undefined)
  }
}

const finish = async (message: string | null) => {
  if (leaving) {
    return
  }
  leaving = true
  await release()
  verification.call = null
  if (message) {
    snackbar.showInfo(message)
  }
  await verification.loadOverview()
  await navigateTo(AuthRoutes.splash, { replace: true })
}

const onPublished = async (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video' | 'datachannel') => {
  if (client === null || mediaType === 'datachannel') {
    return
  }
  await client.subscribe(user, mediaType)
  if (mediaType === 'audio') {
    user.audioTrack?.play()
    return
  }
  phase.value = 'live'
  if (remoteView.value) {
    user.videoTrack?.play(remoteView.value)
  }
}

const start = async () => {
  const credentials = verification.call
  if (credentials === null) {
    await navigateTo(AuthRoutes.splash, { replace: true })
    return
  }
  try {
    const { default: AgoraRTC } = await import('agora-rtc-sdk-ng')
    client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' })
    client.on('user-published', onPublished)
    client.on('user-left', () => finish(t('callEnded')))
    ;[mic, camera] = await AgoraRTC.createMicrophoneAndCameraTracks()
    facing.value = facingOf(camera)
    await client.join(credentials.appId, credentials.channel, credentials.token, credentials.uid)
    await client.publish([mic, camera])
    playLocal(camera)
    if (phase.value === 'connecting') {
      phase.value = 'waiting'
    }
    const cameras = await AgoraRTC.getCameras().catch(() => [])
    canFlip.value = cameras.length > 1
  } catch (error) {
    await finish(isPermissionError(error) ? t('callPermissionDenied') : t('callFailed'))
  }
}

const toggleMic = async () => {
  if (mic === null) {
    return
  }
  micOn.value = !micOn.value
  await mic.setEnabled(micOn.value)
}

const toggleCamera = async () => {
  if (camera === null) {
    return
  }
  cameraOn.value = !cameraOn.value
  await camera.setEnabled(cameraOn.value)
}

const flipCamera = async () => {
  const track = camera
  if (track === null || !cameraOn.value || flipping.value) {
    return
  }
  const next: CameraFacing = facing.value === 'user' ? 'environment' : 'user'
  flipping.value = true
  try {
    await track.setDevice({ facingMode: next })
    if (camera !== track) {
      return
    }
    facing.value = next
    track.stop()
    playLocal(track)
  } catch {
    snackbar.showError(t('callFlipFailed'))
  } finally {
    flipping.value = false
  }
}

onMounted(start)

onBeforeUnmount(() => {
  leaving = true
  release()
  verification.call = null
})
</script>

<template>
  <div class="x10-screen x10-call">
    <AppTopBar :title="t('callTitle')" />
    <div class="x10-call-stage">
      <div ref="remoteView" class="x10-call-remote" />
      <div v-if="phase !== 'live'" class="x10-call-status">
        <v-progress-circular indeterminate color="primary" class="mb-3" />
        <p class="text-body-large">{{ phase === 'connecting' ? t('callConnecting') : t('callWaiting') }}</p>
      </div>
      <div ref="localView" class="x10-call-local" />
    </div>
    <div class="d-flex justify-center ga-4 py-5">
      <v-btn
        :icon="micOn ? mdiMicrophone : mdiMicrophoneOff"
        :aria-label="t('callMute')"
        :variant="micOn ? 'tonal' : 'flat'"
        size="large"
        @click="toggleMic"
      />
      <v-btn
        :icon="cameraOn ? mdiCamera : mdiCameraOff"
        :aria-label="t('callCamera')"
        :variant="cameraOn ? 'tonal' : 'flat'"
        size="large"
        @click="toggleCamera"
      />
      <v-btn
        v-if="canFlip"
        :icon="mdiCameraFlip"
        :aria-label="t('callFlip')"
        :disabled="!cameraOn"
        :loading="flipping"
        variant="tonal"
        size="large"
        @click="flipCamera"
      />
      <v-btn
        :icon="mdiPhoneHangup"
        :aria-label="t('callEnd')"
        color="error"
        size="large"
        @click="finish(null)"
      />
    </div>
  </div>
</template>

<style scoped>
.x10-call {
  display: flex;
  flex-direction: column;
}

.x10-call-stage {
  position: relative;
  flex: 1;
  min-height: 60vh;
  margin: 0 16px;
  overflow: hidden;
  border-radius: 20px;
  background: rgb(var(--v-theme-surface-variant));
}

.x10-call-remote {
  position: absolute;
  inset: 0;
}

.x10-call-status {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
}

.x10-call-local {
  position: absolute;
  inset-block-end: 16px;
  inset-inline-end: 16px;
  width: 112px;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border: 2px solid rgb(var(--v-theme-accent));
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
}
</style>
