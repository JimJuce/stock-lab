<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import Layout from '@/components/Layout.vue'
import MetricCard from '@/components/MetricCard.vue'
import DatePicker from '@/components/DatePicker.vue'

const userStore = useUserStore()
const loading = ref(false)
const historyData = ref<any[]>([])

const today = computed(() => userStore.prefs.defaultDate)

async function loadHistory() {
  loading.value = true
  try {
    // 模拟历史数据
    await new Promise(r => setTimeout(r, 500))
    historyData.value = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today.value)
      d.setDate(d.getDate() - i - 1)
      return {
        date: d.toISOString().split('T')[0],
        total: Math.floor(Math.random() * 50) + 10,
        strict: Math.floor(Math.random() * 8) + 2,
        near: Math.floor(Math.random() * 12) + 3,
        zt: Math.floor(Math.random() * 5) + 1,
        avgScore: (Math.random() * 20 + 60).toFixed(1),
      }
    })
  } finally {
    loading.value = false
  }
}

onMounted(loadHistory)
</script>

<template>
  <Layout>
    <div class="container">
      <div class="page-hero flex flex-wrap justify-between items-end gap-3.5 mb-4.5">
        <div>
          <h1 class="page-title text-[24px] font-bold">历史复盘</h1>
          <p class="page-subtitle text-text-dim mt-1 text-[13px]">回顾每日筛选结果，验证策略有效性</p>
        </div>
        <DatePicker v-model="userStore.prefs.defaultDate" />
      </div>

      <div class="cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4.5">
        <MetricCard label="历史胜率" value="68.5%" delta="+2.3%" delta-color="up" tone="cyan" />
        <MetricCard label="平均收益" value="+3.2%" delta="+0.5%" delta-color="up" tone="gold" />
        <MetricCard label="最大回撤" value="-8.1%" delta="-1.2%" delta-color="down" tone="magenta" />
        <MetricCard label="夏普比率" value="1.84" delta="+0.12" delta-color="up" tone="emerald" />
      </div>

      <div class="panel">
        <h2 class="text-[16px] font-semibold mb-3 flex items-center gap-2">
          <i class="i-carbon-table w-5 h-5" />
          历史筛选记录
        </h2>
        <div class="table-scroll overflow-x-auto">
          <table class="data-table w-full border-collapse text-[13px]" v-if="historyData.length">
            <thead class="sticky top-0 z-5">
              <tr>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">日期</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">筛选数</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">严格</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">接近</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">涨停</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">平均分</th>
                <th class="bg-[#10162b] text-text-dim font-medium border-b border-border-strong text-right px-2.5 py-2.5 whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="h in historyData" :key="h.date" class="transition-colors duration-110 hover:bg-[#00e5ff0f]">
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono">{{ h.date }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono">{{ h.total }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono text-magenta">{{ h.strict }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono text-gold">{{ h.near }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono text-up">{{ h.zt }}</td>
                <td class="border-b border-[#7e98e017] px-2.5 py-1.5 text-right mono">{{ h.avgScore }}</td>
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