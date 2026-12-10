<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useScreeningStore } from '@/stores/screening'
import { useUserStore } from '@/stores/user'
import Layout from '@/components/Layout.vue'
import MetricCard from '@/components/MetricCard.vue'
import DataTable from '@/components/DataTable.vue'
import StockCard from '@/components/StockCard.vue'
import DatePicker from '@/components/DatePicker.vue'

const screeningStore = useScreeningStore()
const userStore = useUserStore()

const loading = ref(false)
const activeTab = ref<'all' | 'strict' | 'near' | 'up'>('all')
const tableData = ref<any[]>([])
const sortState = ref<{ key: string; order: 'asc' | 'desc' } | null>(null)
const currentPage = ref(1)
const pageSize = 20

const today = computed(() => userStore.prefs.defaultDate)

const columns = [
  { key: 'rank', label: '#', width: '50px', align: 'center' as const },
  { key: 'code', label: '代码', width: '90px', align: 'center' as const },
  { key: 'name', label: '名称', width: '140px', align: 'left' as const },
  { key: 'score', label: '评分', width: '70px', align: 'center' as const, sortable: true },
  { key: 'price', label: '现价', width: '80px', align: 'right' as const, sortable: true },
  { key: 'changePct', label: '涨跌幅', width: '90px', align: 'right' as const, sortable: true },
  { key: 'turnover', label: '换手率', width: '90px', align: 'right' as const, sortable: true },
  { key: 'volume', label: '成交量', width: '100px', align: 'right' as const },
  { key: 'amount', label: '成交额', width: '100px', align: 'right' as const },
  { key: 'matched', label: '命中', width: '200px', align: 'left' as const },
]

const highlightRow = (row: any) => {
  if (row.tags?.includes('strict')) return 'strict-row'
  if (row.tags?.includes('active')) return 'active-row'
  return undefined
}

async function loadData() {
  loading.value = true
  try {
    await screeningStore.loadConditions()
    await screeningStore.runScreening({}, today.value)
    tableData.value = screeningStore.results.map((r, i) => ({
      ...r,
      rank: i + 1,
      matched: r.matched?.join('、') || '—',
    }))
    currentPage.value = 1
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const handleSort = (key: string, order: 'asc' | 'desc') => {
  sortState.value = { key, order }
  tableData.value.sort((a, b) => {
    const av = a[key], bv = b[key]
    if (av === bv) return 0
    return order === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1)
  })
  tableData.value = tableData.value.map((r, i) => ({ ...r, rank: i + 1 }))
}

const metrics = computed(() => [
  { label: '筛选股票', value: tableData.value.length, tone: 'cyan' as const },
  { label: '严格通过', value: tableData.value.filter(r => r.tags?.includes('strict')).length, tone: 'magenta' as const },
  { label: '接近通过', value: tableData.value.filter(r => r.tags?.includes('near')).length, tone: 'gold' as const },
  { label: '早盘涨停', value: tableData.value.filter(r => r.tags?.includes('zt')).length, tone: 'up' as const },
])

const filteredData = computed(() => {
  if (activeTab.value === 'all') return tableData.value
  return tableData.value.filter(r => r.tags?.includes(activeTab.value))
})

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredData.value.slice(start, start + pageSize)
})

const totalPages = computed(() => Math.ceil(filteredData.value.length / pageSize))

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'strict', label: '严格通过' },
  { key: 'near', label: '接近通过' },
  { key: 'up', label: '早盘涨停' },
] as const

// 监听日期变化自动重载
watch(today, () => {
  loadData()
})

onMounted(() => {
  loadData()
})
</script>

<template>
  <Layout>
    <div class="container">
      <!-- Page Hero -->
      <div class="page-hero flex flex-wrap justify-between items-end gap-3.5 mb-4.5">
        <div>
          <h1 class="page-title text-[24px] font-bold flex flex-wrap items-center gap-2.5">
            每日量化筛选
            <span class="text-text-dim mono text-[13px]">{{ today }}</span>
          </h1>
          <p class="page-subtitle text-text-dim mt-1 text-[13px]">MA5上穿年线 · 早盘涨停未破板 · 板块扎堆跨期追踪</p>
        </div>
        <DatePicker v-model="userStore.prefs.defaultDate" />
      </div>

      <!-- Metric Cards -->
      <div class="cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4.5">
        <MetricCard v-for="m in metrics" :key="m.label" :label="m.label" :value="m.value" :tone="m.tone" />
      </div>

      <!-- Tabs -->
      <div class="tabs flex flex-wrap gap-2 mb-3">
        <button
          v-for="t in tabs"
          :key="t.key"
          @click="activeTab = t.key"
          class="tab-btn"
          :class="{ 'tab-btn-active': activeTab === t.key }"
        >
          {{ t.label }}
        </button>
      </div>

      <!-- Data Table -->
      <div class="panel">
        <DataTable
          :columns="columns"
          :data="paginatedData"
          row-key="code"
          :highlight-row="highlightRow"
          :sortable="true"
          @sort="handleSort"
          empty-text="正在加载筛选结果..."
        />
        <div class="pagination flex items-center justify-center gap-2 mt-4" v-if="totalPages > 1">
          <button @click="currentPage--" :disabled="currentPage <= 1" class="page-btn px-3 py-1.5 rounded border border-border bg-panel-2 text-text-dim hover:text-cyan hover:border-cyan transition disabled:opacity-35 disabled:cursor-not-allowed">
            <i class="i-carbon-chevron-left w-4 h-4" />
          </button>
          <span class="page-info text-text-dim text-sm mono">
            第 {{ currentPage }} / {{ totalPages }} 页 · 共 {{ filteredData.length }} 只
          </span>
          <button @click="currentPage++" :disabled="currentPage >= totalPages" class="page-btn px-3 py-1.5 rounded border border-border bg-panel-2 text-text-dim hover:text-cyan hover:border-cyan transition disabled:opacity-35 disabled:cursor-not-allowed">
            <i class="i-carbon-chevron-right w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Mobile Card List -->
      <div class="stock-card-list flex flex-col gap-2.5 lg:hidden">
        <StockCard v-for="s in paginatedData" :key="s.code" :stock="s" compact />
      </div>
    </div>
  </Layout>
</template>

<style scoped>
.page-title { color: var(--text); }
.page-subtitle { color: var(--text-dim); }
.tabs button.active {
  color: var(--text);
  background: linear-gradient(135deg, #00e5ff29, #ff2e931f);
  border-color: #00e5ff8c;
  box-shadow: 0 0 14px #00e5ff24;
}
</style>