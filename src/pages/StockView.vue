<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMarketStore } from '@/stores/market'
import { useUserStore } from '@/stores/user'
import Layout from '@/components/Layout.vue'
import MetricCard from '@/components/MetricCard.vue'
import ChartWrapper from '@/components/ChartWrapper.vue'
import DatePicker from '@/components/DatePicker.vue'

const route = useRoute()
const router = useRouter()
const marketStore = useMarketStore()
const userStore = useUserStore()

const code = computed(() => route.params.code as string)
const loading = ref(true)
const quote = ref<any>(null)
const klineData = ref<any[]>([])
const period = ref<'daily' | 'weekly' | 'monthly'>('daily')
const activeTab = ref<'kline' | 'info' | 'flow' | 'news'>('kline')

const tabs = [
  { key: 'kline', label: 'K线图', icon: 'i-carbon-chart-line' },
  { key: 'info', label: '基本面', icon: 'i-carbon-document' },
  { key: 'flow', label: '资金流', icon: 'i-carbon-flow' },
  { key: 'news', label: '新闻', icon: 'i-carbon-news' },
] as const

async function loadData() {
  loading.value = true
  try {
    const [q, k] = await Promise.all([
      marketStore.fetchRealtime([code.value]),
      marketStore.fetchKline(code.value, period.value),
    ])
    if (q && q.length > 0) quote.value = q[0]
    klineData.value = k || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

watch([code, period], loadData)

const isFav = computed(() => userStore.isFavorite(code.value))

const toggleFav = () => userStore.toggleFavorite(code.value)

const goBack = () => router.push('/today')
</script>

<template>
  <Layout>
    <div class="container">
      <!-- Header -->
      <div class="page-hero flex flex-wrap justify-between items-end gap-3.5 mb-4.5">
        <div class="flex items-center gap-3">
          <button @click="goBack" class="btn-ghost p-2" title="返回">
            <i class="i-carbon-chevron-left w-5 h-5" />
          </button>
          <div v-if="quote">
            <h1 class="page-title text-[24px] font-bold flex flex-wrap items-center gap-2.5">
              {{ quote.name }}
              <span class="text-text-dim mono text-[13px]">{{ quote.code }}</span>
            </h1>
            <p class="page-subtitle text-text-dim mt-1 text-[13px]">
              {{ quote.changePct >= 0 ? '+' : '' }}{{ quote.changePct.toFixed(2) }}% 现价 {{ quote.price.toFixed(2) }}
            </p>
          </div>
          <div v-else class="page-title">加载中...</div>
        </div>
        <div class="flex items-center gap-2">
          <button @click="toggleFav" class="btn-ghost p-2" :class="isFav ? 'text-gold' : 'text-text-dim'" :title="isFav ? '取消收藏' : '收藏'">
            <i :class="isFav ? 'i-carbon-star-filled' : 'i-carbon-star'" class="w-5 h-5" />
          </button>
          <DatePicker v-model="userStore.prefs.defaultDate" class="hidden lg:block" />
        </div>
      </div>

      <!-- Metrics -->
      <div v-if="quote" class="cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-4.5">
        <MetricCard label="今开" :value="quote.open.toFixed(2)" tone="cyan" />
        <MetricCard label="最高" :value="quote.high.toFixed(2)" tone="up" />
        <MetricCard label="最低" :value="quote.low.toFixed(2)" tone="magenta" />
        <MetricCard label="成交量" :value="quote.volume.toFixed(0)" tone="gold" />
        <MetricCard label="成交额" :value="quote.amount.toFixed(0)" tone="magenta" />
      </div>

      <!-- Tabs -->
      <div class="tabs flex flex-wrap gap-2 mb-3">
        <button
          v-for="t in tabs"
          :key="t.key"
          @click="activeTab = t.key"
          class="tab-btn flex items-center gap-1.5"
          :class="{ 'tab-btn-active': activeTab === t.key }"
        >
          <i :class="t.icon" class="w-4 h-4" />
          {{ t.label }}
        </button>
      </div>

      <!-- Content Panels -->
      <div class="panel" v-if="activeTab === 'kline' && !loading">
        <div class="filter-bar flex flex-wrap items-center gap-2 mb-3">
          <div class="tabs flex gap-1" role="tablist">
            <button
              v-for="p in ['daily', 'weekly', 'monthly']"
              :key="p"
              @click="period = p as any"
              class="pill-btn text-[12px] px-3 py-1"
              :class="{ 'active': period === p }"
              role="tab"
            >
              {{ p === 'daily' ? '日线' : p === 'weekly' ? '周线' : '月线' }}
            </button>
          </div>
        </div>
        <ChartWrapper :data="klineData" type="candle" x-key="date" :y-keys="['open','close','low','high']" height="400" />
      </div>

      <div class="panel" v-else-if="activeTab === 'info'">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-3">
            <h3 class="text-text-dim text-sm border-b border-border pb-1">基本信息</h3>
            <dl class="space-y-2 text-[13px]" v-if="quote">
              <div class="flex justify-between"><dt class="text-text-dim">代码</dt><dd class="mono text-text">{{ quote.code }}</dd></div>
              <div class="flex justify-between"><dt class="text-text-dim">名称</dt><dd class="text-text">{{ quote.name }}</dd></div>
              <div class="flex justify-between"><dt class="text-text-dim">市盈率</dt><dd class="mono text-text">{{ quote.pe?.toFixed(2) || '—' }}</dd></div>
              <div class="flex justify-between"><dt class="text-text-dim">市净率</dt><dd class="mono text-text">{{ quote.pb?.toFixed(2) || '—' }}</dd></div>
              <div class="flex justify-between"><dt class="text-text-dim">总市值</dt><dd class="mono text-text">{{ quote.marketCap ? (quote.marketCap/1e8).toFixed(2)+'亿' : '—' }}</dd></div>
              <div class="flex justify-between"><dt class="text-text-dim">换手率</dt><dd class="mono text-text">{{ quote.turnover?.toFixed(2) || '—' }}%</dd></div>
            </dl>
          </div>
          <div class="space-y-3">
            <h3 class="text-text-dim text-sm border-b border-border pb-1">技术指标</h3>
            <div class="grid grid-cols-2 gap-2 text-[13px]" v-if="klineData.length">
              <div v-for="ma in [5,10,20,60,250]" :key="ma" class="flex justify-between p-2 bg-[#0a0e1be6] rounded border border-border">
                <span class="text-text-dim">MA{{ma}}</span>
                <span class="mono text-text" v-if="klineData[klineData.length-1]['ma'+ma]">{{ klineData[klineData.length-1]['ma'+ma].toFixed(2) }}</span>
                <span class="text-muted" v-else>—</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel" v-else-if="activeTab === 'flow'">
        <p class="text-text-dim text-center py-8">资金流数据开发中...</p>
      </div>

      <div class="panel" v-else-if="activeTab === 'news'">
        <p class="text-text-dim text-center py-8">新闻数据开发中...</p>
      </div>

      <div class="panel" v-if="loading">
        <p class="text-text-dim text-center py-8">加载中...</p>
      </div>
    </div>
  </Layout>
</template>