<script setup lang="ts">
import { computed, PropType } from 'vue'
import { useUserStore } from '@/stores/user'
import type { ScreenResult } from '@/types'

const props = defineProps({
  stock: { type: Object as PropType<ScreenResult>, required: true },
  compact: { type: Boolean, default: false },
})

const userStore = useUserStore()
const isFav = computed(() => userStore.isFavorite(props.stock.code))

const toggleFav = (e: Event) => {
  e.stopPropagation()
  userStore.toggleFavorite(props.stock.code)
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-cyan'
  if (score >= 60) return 'text-gold'
  if (score >= 40) return 'text-magenta'
  return 'text-up'
}

const metrics = computed(() => [
  { label: '现价', val: props.stock.price.toFixed(2), color: '' },
  { label: '涨跌', val: `${props.stock.changePct >= 0 ? '+' : ''}${props.stock.changePct.toFixed(2)}%`, color: props.stock.changePct >= 0 ? 'up' : 'down' },
  { label: '换手', val: '---', color: '' },
  { label: '量比', val: '---', color: '' },
])
</script>

<template>
  <div class="stock-card relative overflow-hidden" :class="{ 'strict-card': stock.tags?.includes('strict') }">
    <div class="stock-card-head flex justify-between items-start gap-2.5 mb-2.5">
      <div class="stock-card-title flex flex-wrap items-center gap-1.5 min-w-0">
        <span class="stock-card-name text-text font-bold text-[15px]" :class="{ 'line-clamp-1': compact }">{{ stock.name }}</span>
        <span class="stock-card-code text-[12px] text-text-dim mono">{{ stock.code }}</span>
        <button @click="toggleFav" class="p-1 hover:bg-white/5 rounded hover:text-cyan transition-colors" :class="isFav ? 'text-gold' : 'text-muted'" title="收藏">
          <i :class="isFav ? 'i-carbon-star-filled' : 'i-carbon-star'" class="w-4 h-4" />
        </button>
      </div>
      <div class="stock-card-score flex flex-col items-end shrink-0" style="line-height: 1.15;">
        <strong class="mono text-[18px]" :class="getScoreColor(stock.score)">{{ stock.score }}</strong>
        <span class="text-[11px] text-text-dim">分</span>
      </div>
    </div>

    <div class="stock-card-metrics grid grid-cols-4 gap-1.5 border-t border-[#7e98e01a] border-b border-[#7e98e014] py-2">
      <div class="metric-item flex flex-col gap-0.5 min-w-0" v-for="m in metrics" :key="m.label">
        <span class="metric-label text-muted text-[10.5px] truncate">{{ m.label }}</span>
        <span class="metric-val mono text-[13px] font-medium truncate" :class="m.color">{{ m.val }}</span>
      </div>
    </div>

    <div class="stock-card-sub flex flex-wrap gap-1 mt-2 text-[11.5px]" v-if="stock.matched?.length">
      <span class="badge" :class="['badge-' + t.toLowerCase()]" v-for="t in stock.matched.slice(0, 4)" :key="t">{{ t }}</span>
    </div>
  </div>
</template>

<style scoped>
.stock-card {
  border-radius: 8px;
  border: 1px solid var(--border);
  background: linear-gradient(155deg, #10162af0, #0a0e1bf0);
  padding: 12px 13px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 6px 18px #03050e6b;
}
.stock-card::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--magenta), var(--cyan));
  opacity: 0.72;
}
.strict-card {
  background: linear-gradient(155deg, #261028e6, #0b0f1ef2);
  border-color: #ff2e9373;
}
.strict-card::before {
  background: linear-gradient(180deg, var(--magenta), var(--cyan));
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  font-size: 10px;
  font-weight: 500;
  line-height: 16px;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background: #ffffff08;
  color: var(--text-dim);
}
.badge-strict { color: #ff7cc0; background: #ff2e9324; border-color: #ff2e938c; }
.badge-steep { color: var(--gold); background: #ffb8301f; border-color: #ffb83080; }
.badge-just { color: #ff7093; background: #ff477221; border-color: #ff47728c; }
.badge-near { color: var(--cyan); background: #00e5ff1c; border-color: #00e5ff7a; }
.badge-kb { color: #ff82c3; background: #ff2e9326; border-color: #ff2e938c; }
.badge-dual { color: var(--gold); background: linear-gradient(90deg, #ff2e9333, #ffb8302e); border-color: #ffb83099; }
.badge-zt { color: #ff8aa8; background: #ff477221; border-color: #ff477280; }
.badge-pass { color: var(--down); background: #00d68f1a; border-color: #00d68f73; }
.badge-fail { color: #ff7c98; opacity: 0.85; background: #ff477214; border-color: #ff477259; }
.badge-warnx { color: var(--gold); background: #ffb8301a; border-color: #ffb83073; }
.badge-na { color: var(--muted); border-color: var(--border); }
.badge-sector-tag { color: var(--text-dim); cursor: pointer; background: #7e98e014; border-color: #7e98e03d; transition: all 0.13s; }
.badge-sector-tag:hover { color: var(--cyan); border-color: #00e5ff73; }
</style>