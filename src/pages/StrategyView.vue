<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useScreeningStore } from '@/stores/screening'
import Layout from '@/components/Layout.vue'
import MetricCard from '@/components/MetricCard.vue'
import DatePicker from '@/components/DatePicker.vue'
import { useUserStore } from '@/stores/user'

const screeningStore = useScreeningStore()
const userStore = useUserStore()
const loading = ref(true)
const strategies = ref<any[]>([])
const selectedStrategy = ref<string | null>(null)
const backtestResult = ref<any>(null)
const backtestLoading = ref(false)
const btStart = ref('2023-01-01')
const btEnd = ref(new Date().toISOString().split('T')[0])

onMounted(async () => {
  loading.value = true
  try {
    await screeningStore.loadStrategies()
    strategies.value = screeningStore.strategies
    if (strategies.value.length) selectedStrategy.value = strategies.value[0].id
  } finally {
    loading.value = false
  }
})

async function runBacktest() {
  if (!selectedStrategy.value) return
  backtestLoading.value = true
  try {
    backtestResult.value = await screeningStore.runBacktest(selectedStrategy.value, btStart.value, btEnd.value)
  } finally {
    backtestLoading.value = false
  }
}

const getTone = (val: number) => val > 0 ? 'up' : 'magenta'
</script>

<template>
  <Layout>
    <div class="container">
      <div class="page-hero flex flex-wrap justify-between items-end gap-3.5 mb-4.5">
        <div>
          <h1 class="page-title text-[24px] font-bold">策略管理</h1>
          <p class="page-subtitle text-text-dim mt-1 text-[13px]">预设量化策略 · 回测验证 · 实盘跟踪</p>
        </div>
        <DatePicker v-model="userStore.prefs.defaultDate" class="hidden lg:block" />
      </div>

      <div class="cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4.5">
        <MetricCard label="内置策略" :value="strategies.length" tone="cyan" />
        <MetricCard label="平均年化" value="24.5%" tone="gold" />
        <MetricCard label="平均回撤" value="-12.3%" tone="magenta" />
        <MetricCard label="胜率" value="63.2%" tone="up" />
      </div>

      <div class="panel" v-if="!loading">
        <div class="diff-grid grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Strategy List -->
          <div>
            <h2 class="text-[16px] font-semibold mb-3 flex items-center gap-2"><i class="i-carbon-strategy w-5 h-5" /> 预设策略</h2>
            <div class="space-y-2">
              <div
                v-for="s in strategies"
                :key="s.id"
                @click="selectedStrategy = s.id"
                class="card clickable p-4"
                :class="{ 'ring-1 ring-cyan': selectedStrategy === s.id }"
              >
                <div class="flex justify-between items-start">
                  <div>
                    <h3 class="text-text font-semibold">{{ s.name }}</h3>
                    <p class="text-text-dim text-sm mt-0.5">{{ s.description }}</p>
                  </div>
                  <span class="badge" :class="['badge-' + s.type]">{{ s.type }}</span>
                </div>
                <div class="flex flex-wrap gap-1.5 mt-2 text-[11px] text-text-dim">
                  <span class="badge badge-na">年化 {{ s.annualReturn }}%</span>
                  <span class="badge badge-na">回撤 {{ s.maxDrawdown }}%</span>
                  <span class="badge badge-na">夏普 {{ s.sharpe }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Backtest Panel -->
          <div>
            <h2 class="text-[16px] font-semibold mb-3 flex items-center gap-2"><i class="i-carbon-chart-bar w-5 h-5" /> 回测验证</h2>
            <div class="space-y-3" v-if="selectedStrategy">
              <div class="filter-bar flex flex-wrap items-center gap-2">
                <input type="date" v-model="btStart" class="input-base w-auto" />
                <span class="text-text-dim">至</span>
                <input type="date" v-model="btEnd" class="input-base w-auto" />
                <button @click="runBacktest" :disabled="backtestLoading" class="btn-ghost ml-auto">
                  {{ backtestLoading ? '回测中...' : '开始回测' }}
                </button>
              </div>

              <div v-if="backtestResult" class="grid grid-cols-2 gap-3">
                <MetricCard label="年化收益" :value="backtestResult.annualReturn.toFixed(2)+'%'" :tone="getTone(backtestResult.annualReturn)" />
                <MetricCard label="最大回撤" :value="backtestResult.maxDrawdown.toFixed(2)+'%'" tone="magenta" />
                <MetricCard label="夏普比率" :value="backtestResult.sharpeRatio.toFixed(2)" tone="gold" />
                <MetricCard label="胜率" :value="backtestResult.winRate.toFixed(1)+'%'" :tone="getTone(backtestResult.winRate - 50)" />
              </div>

              <div v-if="backtestResult" class="mt-4">
                <h3 class="text-text-dim text-sm mb-2">权益曲线</h3>
                <div class="h-64 bg-[#080b1673] rounded border border-[#7e98e01a] flex items-center justify-center">
                  <span class="text-muted">图表开发中...</span>
                </div>
              </div>
            </div>
            <p v-else class="text-text-dim text-center py-8">请选择一个策略进行回测</p>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>