<script setup lang="ts">
import { ref, computed, watch, PropType } from 'vue'

const props = defineProps({
  modelValue: { type: String, required: true },
  min: { type: String, default: '2020-01-01' },
  max: { type: String, default: () => new Date().toISOString().split('T')[0] },
  quickOptions: { type: Array as PropType<{ label: string; value: string }[]>, default: () => [] },
})

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const showDropdown = ref(false)
const pickerType = ref<'quick' | 'custom'>('quick')

const today = new Date().toISOString().split('T')[0]
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
const weekStart = (() => { const d = new Date(); d.setDate(d.getDate() - d.getDay() + 1); return d.toISOString().split('T')[0] })()
const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
const threeMonthsAgo = (() => { const d = new Date(); d.setMonth(d.getMonth() - 3); return d.toISOString().split('T')[0] })()
const sixMonthsAgo = (() => { const d = new Date(); d.setMonth(d.getMonth() - 6); return d.toISOString().split('T')[0] })()
const yearStart = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]

const quickPresets = computed(() => [
  { label: '今天', value: today },
  { label: '昨天', value: yesterday },
  { label: '本周', value: weekStart },
  { label: '本月', value: monthStart },
  { label: '近3月', value: threeMonthsAgo },
  { label: '近半年', value: sixMonthsAgo },
  { label: '今年以来', value: yearStart },
  ...props.quickOptions,
])

const prevDay = computed(() => {
  const d = new Date(props.modelValue)
  d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
})

const nextDay = computed(() => {
  const d = new Date(props.modelValue)
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
})

const selectQuick = (value: string) => {
  emit('update:modelValue', value)
  showDropdown.value = false
  pickerType.value = 'quick'
}

const selectCustom = (value: string) => {
  emit('update:modelValue', value)
  showDropdown.value = false
  pickerType.value = 'custom'
}

watch(() => props.modelValue, (val) => {
  const found = quickPresets.value.find(p => p.value === val)
  pickerType.value = found ? 'quick' : 'custom'
})
</script>

<template>
  <div class="date-picker-bar flex flex-wrap justify-between items-center gap-2.5 p-2.5 rounded-md border border-border bg-[#0f1322c7]">
    <div class="date-quick-list flex flex-wrap items-center gap-1.5">
      <button
        v-for="opt in quickPresets"
        :key="opt.value"
        @click="selectQuick(opt.value)"
        class="date-pill flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-border bg-panel-2 text-text-dim text-[12.5px] transition-all duration-140 hover:text-text hover:border-border-strong hover:bg-panel-hover"
        :class="{
          'active': modelValue === opt.value && pickerType === 'quick',
          'dimmed': modelValue !== opt.value,
        }"
      >
        {{ opt.label }}
      </button>
    </div>

    <div class="date-nav-group flex flex-wrap items-center gap-1.5">
      <button @click="selectCustom(prevDay)" class="step-btn px-2.5 py-1.5 rounded-[8px] border border-border bg-panel-2 text-text-dim text-[12px] hover:text-cyan hover:border-[#00e5ff73] transition-colors" :disabled="modelValue <= min" :class="{ 'opacity-35 cursor-not-allowed': modelValue <= min }">
        <i class="i-carbon-chevron-left w-4 h-4" />
      </button>
      <input
        type="date"
        :value="modelValue"
        @change="selectCustom(($event.target as HTMLInputElement).value)"
        :min="min"
        :max="max"
        class="input-base w-auto min-w-[150px] px-3 py-1.5 text-center"
      />
      <button @click="selectCustom(nextDay)" class="step-btn px-2.5 py-1.5 rounded-[8px] border border-border bg-panel-2 text-text-dim text-[12px] hover:text-cyan hover:border-[#00e5ff73] transition-colors" :disabled="modelValue >= max" :class="{ 'opacity-35 cursor-not-allowed': modelValue >= max }">
        <i class="i-carbon-chevron-right w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.date-pill.active {
  color: var(--text);
  background: linear-gradient(to bottom right, #00e5ff29, #ff2e931f);
  border-color: #00e5ff94;
  box-shadow: 0 0 12px #00e5ff24;
}
.date-pill.dimmed:not(.active) { opacity: 0.55; }
</style>