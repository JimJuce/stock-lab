import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ScreenCondition, ScreenResult, Strategy, BacktestResult } from '@/types'
import { screenApi } from '@/api/client'

export const useScreeningStore = defineStore('screening', () => {
  // 状态
  const conditions = ref<ScreenCondition[]>([])
  const currentConditions = ref<Record<string, any>>({})
  const results = ref<ScreenResult[]>([])
  const strategies = ref<Strategy[]>([])
  const backtestResult = ref<BacktestResult | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedDate = ref<string>(new Date().toISOString().split('T')[0])

  // 计算属性
  const conditionsByType = computed(() => {
    const map: Record<string, ScreenCondition[]> = {}
    conditions.value.forEach(c => {
      if (!map[c.type]) map[c.type] = []
      map[c.type].push(c)
    })
    return map
  })

  // 加载筛选条件
  async function loadConditions() {
    if (conditions.value.length) return conditions.value
    loading.value = true
    error.value = null
    try {
      conditions.value = await screenApi.conditions()
      return conditions.value
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 执行筛选（支持分页）
  async function runScreening(conditions?: Record<string, any>, date?: string, page = 1, limit = 20) {
    loading.value = true
    error.value = null
    try {
      const cond = conditions || currentConditions.value
      const dt = date || selectedDate.value
      const response = await screenApi.run(cond, dt, page, limit)
      results.value = response.data
      return response
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 加载预设策略
  async function loadStrategies() {
    if (strategies.value.length) return strategies.value
    loading.value = true
    error.value = null
    try {
      strategies.value = await screenApi.strategies()
      return strategies.value
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 回测
  async function runBacktest(strategyId: string, startDate: string, endDate: string) {
    loading.value = true
    error.value = null
    try {
      backtestResult.value = await screenApi.backtest(strategyId, startDate, endDate)
      return backtestResult.value
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  // 更新当前条件
  function setCondition(key: string, value: any) {
    currentConditions.value[key] = value
  }

  function setConditions(obj: Record<string, any>) {
    currentConditions.value = { ...obj }
  }

  function resetConditions() {
    currentConditions.value = {}
  }

  function setDate(date: string) {
    selectedDate.value = date
  }

  return {
    conditions,
    currentConditions,
    results,
    strategies,
    backtestResult,
    loading,
    error,
    selectedDate,
    conditionsByType,
    loadConditions,
    runScreening,
    loadStrategies,
    runBacktest,
    setCondition,
    setConditions,
    resetConditions,
    setDate,
  }
})