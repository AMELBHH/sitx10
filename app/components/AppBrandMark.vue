<script setup lang="ts">
withDefaults(defineProps<{ label: string; animated?: boolean }>(), { animated: false })

const id = useId()

const X_BODY = 'M8 19L118 152L11 280L9 285L91 286L107 281L125 264L159 223L146 204L142 202L95 257L91 259L65 258L67 253L152 154L147 145L65 46L70 44L90 45L103 55L271 257L270 259L246 259L240 256L171 173L166 171L152 189L152 192L220 274L232 282L245 286L327 285L325 280L114 29L102 21L91 18Z'
const X_ARM = 'M328 18L244 18L236 20L223 28L178 80L177 85L189 101L193 103L243 46L250 44L271 46L210 119L212 126L221 138L226 141L328 21Z'
const ONE_SHAPE = 'M316 67L314 85L310 93L334 94L336 96L336 252L358 253L362 252L362 68Z'
const ZERO_SHAPE = 'M476.2 65.7A94.1 94.1 0 1 0 476.2 253.9A94.1 94.1 0 1 0 476.2 65.7ZM476.2 92.2A67.6 67.6 0 1 1 476.2 227.4A67.6 67.6 0 1 1 476.2 92.2Z'
const ONE_STROKE = 'M311 80.5L349 80.5L349 253'
const ZERO_STROKE = 'M476.2 78.95A80.85 80.85 0 1 0 476.2 240.65A80.85 80.85 0 1 0 476.2 78.95A80.85 80.85 0 0 0 464.95 79.74'
</script>

<template>
  <svg
    class="x10-mark"
    :class="{ 'x10-mark--animated': animated }"
    viewBox="0 12 580 280"
    role="img"
    :aria-label="label"
  >
    <defs>
      <linearGradient :id="`${id}-gold`" gradientUnits="userSpaceOnUse" x1="0" y1="18" x2="560" y2="290">
        <stop offset="0" class="x10-mark__stop-light" />
        <stop offset="0.5" class="x10-mark__stop-mid" />
        <stop offset="1" class="x10-mark__stop-deep" />
      </linearGradient>
      <linearGradient :id="`${id}-shine`" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" class="x10-mark__shine-edge" />
        <stop offset="0.5" class="x10-mark__shine-core" />
        <stop offset="1" class="x10-mark__shine-edge" />
      </linearGradient>
      <clipPath :id="`${id}-glyphs`">
        <path :d="X_BODY" />
        <path :d="X_ARM" />
        <path :d="ONE_SHAPE" />
        <path :d="ZERO_SHAPE" clip-rule="evenodd" />
      </clipPath>
    </defs>
    <g class="x10-mark__x">
      <path class="x10-mark__fill" :d="X_BODY" :fill="`url(#${id}-gold)`" />
      <path class="x10-mark__fill x10-mark__fill--late" :d="X_ARM" :fill="`url(#${id}-gold)`" />
      <path class="x10-mark__trace" :d="X_BODY" pathLength="1" />
      <path class="x10-mark__trace x10-mark__trace--late" :d="X_ARM" pathLength="1" />
    </g>
    <path class="x10-mark__pen x10-mark__pen--one" :d="ONE_STROKE" pathLength="1" :stroke="`url(#${id}-gold)`" />
    <path class="x10-mark__pen x10-mark__pen--zero" :d="ZERO_STROKE" pathLength="1" :stroke="`url(#${id}-gold)`" />
    <g v-if="animated" :clip-path="`url(#${id}-glyphs)`" aria-hidden="true">
      <rect class="x10-mark__shine" x="-180" y="0" width="150" height="320" :fill="`url(#${id}-shine)`" />
    </g>
  </svg>
</template>

<style scoped>
.x10-mark {
  display: block;
  overflow: visible;
}

.x10-mark__stop-light {
  stop-color: rgb(var(--v-gold-gradient-1));
}

.x10-mark__stop-mid {
  stop-color: rgb(var(--v-gold-gradient-2));
}

.x10-mark__stop-deep {
  stop-color: rgb(var(--v-gold-gradient-3));
}

.x10-mark__shine-edge {
  stop-color: rgb(var(--v-theme-gold-highlight));
  stop-opacity: 0;
}

.x10-mark__shine-core {
  stop-color: rgb(var(--v-theme-gold-highlight));
  stop-opacity: 0.7;
}

.x10-mark__trace {
  fill: none;
  stroke: rgb(var(--v-theme-primary));
  stroke-width: 5;
  stroke-linejoin: round;
  opacity: 0;
}

.x10-mark__pen {
  fill: none;
  stroke-width: 26.5;
  stroke-linecap: butt;
  stroke-linejoin: miter;
}

.x10-mark--animated {
  animation: x10-mark-arrive 1100ms var(--x10-ease-enter) both;
}

.x10-mark--animated .x10-mark__trace {
  stroke-dasharray: 1;
  animation: x10-mark-trace 1050ms cubic-bezier(0.65, 0, 0.35, 1) 80ms both;
}

.x10-mark--animated .x10-mark__trace--late {
  animation-delay: 260ms;
  animation-duration: 900ms;
}

.x10-mark--animated .x10-mark__fill {
  animation: x10-mark-pour 420ms var(--x10-ease-enter) 620ms both;
}

.x10-mark--animated .x10-mark__fill--late {
  animation-delay: 760ms;
}

.x10-mark--animated .x10-mark__pen {
  stroke-dasharray: 1;
  animation: x10-mark-write 420ms cubic-bezier(0.65, 0, 0.35, 1) both;
}

.x10-mark--animated .x10-mark__pen--one {
  animation-delay: 640ms;
  animation-duration: 360ms;
}

.x10-mark--animated .x10-mark__pen--zero {
  animation-delay: 900ms;
  animation-duration: 620ms;
}

.x10-mark__shine {
  transform: translateX(0) skewX(-18deg);
  transform-box: view-box;
  animation: x10-mark-shine 2600ms cubic-bezier(0.45, 0, 0.2, 1) 1500ms infinite both;
}

@media (prefers-reduced-motion: reduce) {
  .x10-mark--animated,
  .x10-mark--animated * {
    animation: none !important;
  }
}

@keyframes x10-mark-arrive {
  from {
    opacity: 0;
    transform: scale(0.94);
  }

  25% {
    opacity: 1;
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes x10-mark-trace {
  0% {
    stroke-dashoffset: 1;
    opacity: 1;
  }

  70% {
    stroke-dashoffset: 0;
    opacity: 1;
  }

  100% {
    stroke-dashoffset: 0;
    opacity: 0;
  }
}

@keyframes x10-mark-pour {
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes x10-mark-write {
  from {
    stroke-dashoffset: 1;
  }

  to {
    stroke-dashoffset: 0;
  }
}

@keyframes x10-mark-shine {
  0% {
    transform: translateX(0) skewX(-18deg);
  }

  35%,
  100% {
    transform: translateX(860px) skewX(-18deg);
  }
}
</style>
