<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useScreeningStore } from '@/stores/screening'
import Layout from '@/components/Layout.vue'
import DatePicker from '@/components/DatePicker.vue'
import { useUserStore } from '@/stores/user'

const screeningStore = useScreeningStore()
const userStore = useUserStore()
const loading = ref(true)
const activeCategory = ref<string>('all')

onMounted(async () => {
  loading.value = true
  try {
    await screeningStore.loadConditions()
  } finally {
    loading.value = false
  }
})

const categories = computed((): string[] => {
  const conditions = screeningStore.conditions as any
  const types = conditions.value.map((c: any) => c.type) as string[]
  const cats = ['all', ...new Set(types)]
  return cats
})

const filteredConditions = computed(() => {
  const conditions = screeningStore.conditions as any
  if (activeCategory.value === 'all') return conditions.value
  return conditions.value.filter((c: any) => c.type === activeCategory.value)
})

function runScreen() {
  screeningStore.runScreening()
}

const isSelected = (key: string, value: any) => {
  const arr = (screeningStore.currentConditions as any)[key]
  return Array.isArray(arr) && arr.includes(value)
}

const toggleMulti = (key: string, value: any) => {
  const conditions = screeningStore.currentConditions as Record<string, any[]>
  const arr = conditions[key] || []
  const idx = arr.indexOf(value)
  if (idx === -1) arr.push(value)
  else arr.splice(idx, 1)
  screeningStore.setCondition(key, [...arr])
}
</script>

<template>
  <Layout>
    <div class="container">
      <div class="page-hero flex flex-wrap justify-between items-end gap-3.5 mb-4.5">
        <div>
          <h1 class="page-title text-[24px] font-bold">自定义选股器</h1>
          <p class="page-subtitle text-text-dim mt-1 text-[13px]">组合多维条件 · 实时筛选 · 结果导出</p>
        </div>
        <DatePicker v-model="userStore.prefs.defaultDate" class="hidden lg:block" />
      </div>

      <div class="panel" v-if="!loading">
        <div class="diff-grid grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
          <!-- Conditions Sidebar -->
          <div class="space-y-4">
            <div class="filter-bar flex items-center gap-2">
              <input type="text" placeholder="搜索条件..." class="input-base flex-1" />
            </div>

            <div class="tabs flex gap-1" role="tablist">
              <button
                v-for="cat in categories"
                :key="cat"
                @click="activeCategory = cat"
                class="pill-btn text-[11px] px-2.5 py-1 flex-1 text-center"
                :class="{ 'active': activeCategory === cat }"
                role="tab"
              >
                {{ cat === 'all' ? '全部' : cat === 'range' ? '数值范围' : cat === 'select' ? '单选' : cat === 'multi' ? '多选' : '布尔' }}
              </button>
            </div>

            <div class="space-y-3 max-h-[600px] overflow-y-auto scrollbar-thin">
              <div
                v-for="cond in filteredConditions"
                :key="cond.id"
                class="bg-panel-2 border border-border rounded-md p-3"
              >
                <div class="flex items-center justify-between mb-2">
                  <label class="text-text font-medium text-[13px]">{{ cond.label }}</label>
                  <span class="badge badge-na text-[10px]">{{ cond.type }}</span>
                </div>

                <!-- Range Input -->
                <div v-if="cond.type === 'range'" class="flex items-center gap-2">
                  <input type="number" v-model.number="screeningStore.currentConditions[cond.key]" :placeholder="cond.min" :min="cond.min" :max="cond.max" :step="cond.step" class="input-base w-full" />
                </div>

                <!-- Select -->
                <select v-else-if="cond.type === 'select'" v-model="screeningStore.currentConditions[cond.key]" class="input-base w-full">
                  <option value="">请选择</option>
                  <option v-for="o in cond.options" :key="o.value" :value="o.value">{{ o.label }}</option>
                </select>

                <!-- Multi Select (simplified) -->
                <div v-else-if="cond.type === 'multi'" class="flex flex-wrap gap-1.5">
                  <button
                    v-for="o in cond.options"
                    :key="o.value"
                    @click="toggleMulti(cond.key, o.value)"
                    :class="['badge', 'badge-sector-tag', { 'bg-[#00e5ff24] border-[#00e5ff73] text-cyan': isSelected(cond.key, o.value) }]"
                    class="text-[11px]"
                  >
                    {{ o.label }}
                  </button>
                </div>

                <!-- Boolean -->
                <label v-else-if="cond.type === 'boolean'" class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" v-model="screeningStore.currentConditions[cond.key]" class="w-4 h-4 accent-cyan" />
                  <span class="text-text text-[13px]">启用</span>
                </label>
              </div>
            </div>

            <button @click="runScreen" class="btn-ghost w-full py-2.5 text-cyan border-cyan/70 hover:bg-cyan/10">
              <i class="i-carbon-search w-4 h-4 mr-1.5" /> 开始筛选
            </button>
          </div>

          <!-- Results Panel -->
          <div>
            <h2 class="text-[16px] font-semibold mb-3 flex items-center gap-2">
              <i class="i-carbon-data-table w-5 h-5" />
              筛选结果 <span class="text-text-dim text-sm normal">({{ screeningStore.results.length }})</span>
            </h2>
            <div class="stock-card-list flex flex-col gap-2.5" v-if="screeningStore.results.length">
              <div v-for="s in screeningStore.results" :key="s.code" class="stock-card relative overflow-hidden" :class="{ 'strict-card': s.tags?.includes('strict') }">
                <div class="stock-card-head flex justify-between items-start gap-2.5 mb-2.5">
                  <div class="stock-card-title flex flex-wrap items-center gap-1.5 min-w-0">
                    <span class="stock-card-name text-text font-bold text-[15px]">{{ s.name }}</span>
                    <span class="stock-card-code text-[12px] text-text-dim mono">{{ s.code }}</span>
                  </div>
                  <div class="stock-card-score flex flex-col items-end shrink-0" style="line-height: 1.15;">
                    <strong class="mono text-[18px]" :class="s.score >= 80 ? 'text-cyan' : s.score >= 60 ? 'text-gold' : 'text-magenta'">{{ s.score }}</strong>
                    <span class="text-[11px] text-text-dim">分</span>
                  </div>
                </div>
                <div class="stock-card-metrics grid grid-cols-4 gap-1.5 border-t border-[#7e98e01a] border-b border-[#7e98e014] py-2">
                  <div class="metric-item flex flex-col gap-0.5 min-w-0" v-for="m in [{label:'现价',val:s.price},{label:'涨跌',val:s.changePct+'%'},{label:'换手',val:'---'},{label:'量比',val:'---'}]" :key="m.label">
                    <span class="metric-label text-muted text-[10.5px] truncate">{{ m.label }}</span>
                    <span class="metric-val mono text-[13px] font-medium truncate" :class="m.label==='涨跌' && s.changePct >= 0 ? 'up' : m.label==='涨跌' ? 'down' : ''">{{ m.val }}</span>
                  </div>
                </div>
                <div class="stock-card-sub flex flex-wrap gap-1 mt-2 text-[11.5px]" v-if="s.matched?.length">
                  <span class="badge" :class="['badge-' + t.toLowerCase()]" v-for="t in s.matched.slice(0, 4)" :key="t">{{ t }}</span>
                </div>
              </div>
            </div>
            <div v-else class="empty text-center py-12 text-muted">
              <i class="i-carbon-filter w-12 h-12 mb-3 opacity-30" />
              <p>设置条件并点击「开始筛选」</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<style scoped>
.stock-card {
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: var(--shadow-panel);
  background: linear-gradient(160deg, #12182ceb, #0b0f1deb);
  padding: 12px 13px;
  position: relative;
  overflow: hidden;
}
.stock-card::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--cyan), var(--magenta));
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