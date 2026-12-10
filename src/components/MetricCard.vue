<script setup lang="ts">
import { computed } from 'vue'

interface MetricCardProps {
  label: string
  value: string | number
  delta?: string | number
  deltaColor?: 'up' | 'down' | 'cyan' | 'gold' | 'magenta'
  trend?: 'up' | 'down' | 'flat'
  icon?: string
  tone?: 'up' | 'cyan' | 'gold' | 'magenta' | 'emerald'
  clickable?: boolean
  onClick?: () => void
}

const props = withDefaults(defineProps<MetricCardProps>(), {
  deltaColor: 'cyan',
  trend: 'flat',
  tone: 'cyan',
  clickable: false,
})

const deltaNum = computed(() => typeof props.delta === 'number' ? props.delta : Number(props.delta))
const showDelta = computed(() => props.delta !== undefined && !isNaN(deltaNum.value))
const deltaClass = computed(() => {
  if (!showDelta.value) return ''
  if (deltaNum.value > 0) return 'up'
  if (deltaNum.value < 0) return 'down'
  return props.deltaColor
})
</script>

<template>
  <div
    class="card transition-all duration-160"
    :class="[
      'tone-' + tone,
      { clickable: clickable },
    ]"
    @click="onClick"
    role="button"
    tabindex="0"
    @keydown.enter="onClick"
    @keydown.space.prevent="onClick"
  >
    <div class="label flex justify-between items-center mb-1.5 text-[12px]">
      <span class="text-text-dim">{{ label }}</span>
      <i v-if="icon" :class="icon" class="w-4 h-4 text-muted" />
    </div>
    <div class="value mono font-bold text-[27px] leading-[1.15] text-text">{{ value }}</div>
    <div v-if="showDelta" class="delta text-[12px] mt-1.5" :class="deltaClass">
      <i class="w-3 h-3 inline-block mr-0.5" :class="deltaNum > 0 ? 'i-carbon-arrow-up' : 'i-carbon-arrow-down'" />
      <span class="mono">{{ deltaNum > 0 ? '+' : '' }}{{ deltaNum.toFixed(deltaNum === Math.floor(deltaNum) ? 0 : 2) }}</span>
    </div>
  </div>
</template>

<style scoped>
.card {
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-panel);
  background: linear-gradient(160deg, #12182ceb, #0b0f1deb);
  padding: 14px 16px;
  position: relative;
  overflow: hidden;
}
.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--cyan), var(--magenta));
  opacity: 0.72;
}
.tone-up::before { background: linear-gradient(90deg, var(--up), var(--magenta)); }
.tone-cyan::before { background: linear-gradient(90deg, var(--cyan), #4b8bff); }
.tone-gold::before { background: linear-gradient(90deg, var(--gold), #ff7a45); }
.tone-magenta::before { background: linear-gradient(90deg, var(--magenta), #9b5cff); }
.tone-emerald::before { background: linear-gradient(90deg, var(--down), var(--cyan)); }
.card.clickable { cursor: pointer; }
.card.clickable:hover {
  box-shadow: var(--shadow-panel), var(--shadow-glow-cyan);
  border-color: #00e5ff66;
  transform: translateY(-2px);
}
.label { color: var(--text-dim); }
.value { font-family: var(--font-mono); font-weight: 700; font-size: 27px; line-height: 1.15; color: var(--text); }
.delta { color: var(--muted); margin-top: 6px; font-size: 12px; }
.delta.up { color: var(--up); }
.delta.down { color: var(--down); }
.delta.cyan { color: var(--cyan); }
.delta.gold { color: var(--gold); }
.delta.magenta { color: var(--magenta); }
</style>