import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Quote, KLine, RankItem, SectorData } from '@/types'
import { marketApi } from '@/api/client'

export const useMarketStore = defineStore('market', () => {
  // 状态
  const realtimeQuotes = ref<Map<string, Quote>>(new Map())
  const klineCache = ref<Map<string, KLine[]>>(new Map())
  const rankData = ref<Record<string, RankItem[]>>({})
  const sectors = ref<SectorData[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性
  const getQuote = computed(() => (code: string) => realtimeQuotes.value.get(code))
  const getKline = computed(() => (code: string) => klineCache.value.get(code))

  // 批量获取实时行情
  async function fetchRealtime(codes: string[]) {
    if (!codes.length) return
    loading.value = true
    error.value = null
    try {
      const quotes = await marketApi.realtime(codes)
      quotes.forEach(q => realtimeQuotes.value.set(q.code, q))
      return quotes
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 获取 K 线
  async function fetchKline(code: string, period: 'daily' | 'weekly' | 'monthly' = 'daily', count = 200) {
    const cacheKey = `${code}:${period}`
    if (klineCache.value.has(cacheKey)) return klineCache.value.get(cacheKey)!

    loading.value = true
    error.value = null
    try {
      const data = await marketApi.kline(code, period, count)
      klineCache.value.set(cacheKey, data)
      return data
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 获取排行榜
  async function fetchRank(type: 'gain' | 'loss' | 'volume' | 'amount' | 'turnover', limit = 50) {
    if (rankData.value[type]?.length) return rankData.value[type]

    loading.value = true
    error.value = null
    try {
      const data = await marketApi.rank(type, limit)
      rankData.value[type] = data
      return data
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 获取板块
  async function fetchSectors() {
    if (sectors.value.length) return sectors.value

    loading.value = true
    error.value = null
    try {
      const data = await marketApi.sectors()
      sectors.value = data
      return data
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 清理缓存
  function clearCache() {
    realtimeQuotes.value.clear()
    klineCache.value.clear()
    rankData.value = {}
    sectors.value = []
  }

  return {
    realtimeQuotes,
    klineCache,
    rankData,
    sectors,
    loading,
    error,
    getQuote,
    getKline,
    fetchRealtime,
    fetchKline,
    fetchRank,
    fetchSectors,
    clearCache,
  }
})