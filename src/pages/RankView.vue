<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useMarketStore } from '@/stores/market'
import Layout from '@/components/Layout.vue'
import MetricCard from '@/components/MetricCard.vue'
import DatePicker from '@/components/DatePicker.vue'
import { useUserStore } from '@/stores/user'

const marketStore = useMarketStore()
const userStore = useUserStore()
const loading = ref(true)
const rankData = ref<any[]>([])
const rankType = ref<'gain' | 'loss' | 'volume' | 'amount' | 'turnover'>('gain')

const rankTabs = [
  { key: 'gain', label: '涨幅榜', icon: 'i-carbon-arrow-up' },
  { key: 'loss', label: '跌幅榜', icon: 'i-carbon-arrow-down' },
  { key: 'volume', label: '成交量', icon: 'i-carbon-chart-bar' },
  { key: 'amount', label: '成交额', icon: 'i-carbon-currency' },
  { key: 'turnover', label: '换手率', icon: 'i-carbon-refresh' },
] as const

async function loadRank() {
  loading.value = true
  try {
    rankData.value = await marketStore.fetchRank(rankType.value, 100)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

watch(rankType, loadRank)
onMounted(loadRank)
</script>

<template>
  <Layout>
    <div class="container">
      <div class="page-hero flex flex-wrap justify-between items-end gap-3.5 mb-4.5">
        <div>
          <h1 class="page-title text-[24px] font-bold">排行榜</h1>
          <p class="page-subtitle text-text-dim mt-1 text-[13px]">实时涨跌幅 · 成交量/额 · 换手率 · 资金流向</p>
        </div>
        <DatePicker v-model="userStore.prefs.defaultDate" class="hidden lg:block" />
      </div>

      <div class="cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4.5">
        <MetricCard label="上涨家数" value="3,245" tone="up" />
        <MetricCard label="下跌家数" value="1,876" tone="magenta" />
        <MetricCard label="涨停家数" value="87" tone="gold" />
        <MetricCard label="跌停家数" value="12" tone="magenta" />
      </div>

      <div class="tabs flex flex-wrap gap-2 mb-3">
        <button
          v-for="t in rankTabs"
          :key="t.key"
          @click="rankType = t.key"
          class="tab-btn flex items-center gap-1.5"
          :class="{ 'tab-btn-active': rankType === t.key }"
        >
          <i :class="t.icon" class="w-4 h-4" />
          {{ t.label }}
        </button>
      </div>

      <div class="panel" v-if="!loading">
        <div class="table-scroll overflow-x-auto">
          <table class="data-table w-full border-collapse text-[13px]">
            <thead class="sticky top-0 z-5">
              <tr>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-center px-2.5 py-2.5 whitespace-nowrap">#</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-center px-2.5 py-2.5 whitespace-nowrap">代码</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-left px-2.5 py-2.5 whitespace-nowrap">名称</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">现价</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">
                  <span v-if="rankType==='gain' || rankType==='loss'">涨跌幅</span>
                  <span v-else-if="rankType==='volume'">成交量</span>
                  <span v-else-if="rankType==='amount'">成交额</span>
                  <span v-else>换手率</span>
                </th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">成交额(亿)</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">换手率%</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in rankData" :key="r.code" class="transition-colors duration-110 hover:bg-[#00e5ff0f]" @click="$router.push('/stock/'+r.code)">
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-center mono text-text-dim">{{ i + 1 }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-center mono">{{ r.code }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-left font-medium">{{ r.name }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono">{{ r.price.toFixed(2) }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono" :class="rankType==='loss' ? 'down' : 'up'">
                  {{ rankType==='gain' || rankType==='loss' ? (r.changePct >= 0 ? '+' : '') + r.changePct.toFixed(2) + '%' : rankType==='volume' ? r.volume.toLocaleString() : rankType==='amount' ? (r.amount/1e8).toFixed(2) : r.turnover.toFixed(2) + '%' }}
                </td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono">{{ (r.amount/1e8).toFixed(2) }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono">{{ r.turnover.toFixed(2) }}%</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right">
                  <button class="btn-ghost text-[11px] px-2.5 py-1">详情</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </Layout>
</template>