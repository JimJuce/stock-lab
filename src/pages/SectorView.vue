<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Layout from '@/components/Layout.vue'
import MetricCard from '@/components/MetricCard.vue'
import DatePicker from '@/components/DatePicker.vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(true)
const sectors = ref<any[]>([])
const activeTab = ref<'concept' | 'industry' | 'area'>('concept')

const sectorTabs = [
  { key: 'concept' as const, label: '概念板块' },
  { key: 'industry' as const, label: '行业板块' },
  { key: 'area' as const, label: '地域板块' },
] as const

onMounted(async () => {
  loading.value = true
  try {
    await new Promise(r => setTimeout(r, 500))
    // 模拟板块数据
    sectors.value = [
      { name: '人工智能', code: 'AI', changePct: 3.45, stocks: 45, leadingStocks: [{ code: '000001', name: '平安银行', changePct: 5.2 }, { code: '600036', name: '招商银行', changePct: 4.8 }] },
      { name: '新能源', code: 'NE', changePct: 2.18, stocks: 38, leadingStocks: [{ code: '300750', name: '宁德时代', changePct: 3.5 }, { code: '601899', name: '紫金矿业', changePct: 2.9 }] },
      { name: '半导体', code: 'SC', changePct: 1.92, stocks: 52, leadingStocks: [{ code: '688981', name: '中芯国际', changePct: 4.1 }, { code: '002463', name: '沪硅产业', changePct: 3.7 }] },
      { name: '医药生物', code: 'MED', changePct: -0.45, stocks: 67, leadingStocks: [{ code: '600276', name: '恒瑞医药', changePct: 1.2 }, { code: '300015', name: '爱尔眼科', changePct: 0.8 }] },
      { name: '白酒', code: 'LIQ', changePct: -1.23, stocks: 18, leadingStocks: [{ code: '600519', name: '贵州茅台', changePct: -0.5 }, { code: '000858', name: '五粮液', changePct: -0.8 }] },
      { name: '银行', code: 'BANK', changePct: 0.67, stocks: 42, leadingStocks: [{ code: '601398', name: '工商银行', changePct: 1.1 }, { code: '601939', name: '建设银行', changePct: 0.9 }] },
    ]
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <Layout>
    <div class="container">
      <div class="page-hero flex flex-wrap justify-between items-end gap-3.5 mb-4.5">
        <div>
          <h1 class="page-title text-[24px] font-bold">板块分析</h1>
          <p class="page-subtitle text-text-dim mt-1 text-[13px]">热点板块轮动 · 领涨股挖掘 · 跨期追踪</p>
        </div>
        <DatePicker v-model="userStore.prefs.defaultDate" class="hidden lg:block" />
      </div>

      <div class="cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4.5">
        <MetricCard label="板块总数" value="87" tone="cyan" />
        <MetricCard label="上涨板块" value="54" delta="+12" delta-color="up" tone="up" />
        <MetricCard label="下跌板块" value="33" delta="-8" delta-color="down" tone="magenta" />
        <MetricCard label="领涨幅度" value="+3.45%" tone="gold" />
      </div>

      <div class="tabs flex flex-wrap gap-2 mb-3">
        <button v-for="t in sectorTabs" :key="t.key" @click="activeTab=t.key" class="tab-btn" :class="{'tab-btn-active':activeTab===t.key}">{{t.label}}</button>
      </div>

      <div class="panel" v-if="!loading">
        <div class="table-scroll overflow-x-auto">
          <table class="data-table w-full border-collapse text-[13px]">
            <thead class="sticky top-0 z-5">
              <tr>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-left px-2.5 py-2.5 whitespace-nowrap">板块名称</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">涨跌幅</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">股票数</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-left px-2.5 py-2.5 whitespace-nowrap">龙头股</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in sectors" :key="s.code" class="transition-colors duration-110 hover:bg-[#00e5ff0f]">
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-left font-medium">{{ s.name }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono" :class="s.changePct >= 0 ? 'up' : 'down'">{{ s.changePct >= 0 ? '+' : '' }}{{ s.changePct.toFixed(2) }}%</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono">{{ s.stocks }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-left">
                  <span v-for="ls in s.leadingStocks" :key="ls.code" class="badge badge-sector-tag mr-1 mb-1 inline-flex" @click.stop="$router.push('/stock/'+ls.code)">
                    {{ ls.name }} <span class="mono" :class="ls.changePct >= 0 ? 'up' : 'down'">{{ ls.changePct >= 0 ? '+' : '' }}{{ ls.changePct.toFixed(2) }}%</span>
                  </span>
                </td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right">
                  <button class="btn-ghost text-[11px] px-2.5 py-1" @click="$router.push('/stock/'+s.code)">查看</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </Layout>
</template>