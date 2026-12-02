<script setup lang="ts">
const props = defineProps<{ seconds: number }>()
const emit = defineEmits<{ finished: [] }>()

const remaining = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const stop = () => {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

const start = () => {
  stop()
  remaining.value = props.seconds
  if (remaining.value <= 0) {
    return
  }
  timer = setInterval(() => {
    if (remaining.value <= 1) {
      stop()
      remaining.value = 0
      emit('finished')
      return
    }
    remaining.value -= 1
  }, 1000)
}

watch(() => props.seconds, start, { immediate: true })
onBeforeUnmount(stop)
</script>

<template>
  <slot :remaining="remaining" />
</template>
