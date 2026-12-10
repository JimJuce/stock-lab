import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { UserPreferences } from '@/types'

const STORAGE_KEY = 'stock-lab-prefs'

const defaultPrefs: UserPreferences = {
  theme: 'dark',
  autoRefresh: true,
  refreshInterval: 30000,
  defaultDate: new Date().toISOString().split('T')[0],
  favoriteStocks: [],
}

export const useUserStore = defineStore('user', () => {
  const prefs = ref<UserPreferences>((() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? { ...defaultPrefs, ...JSON.parse(stored) } : defaultPrefs
    } catch {
      return defaultPrefs
    }
  })())

  // 持久化
  watch(prefs, (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  }, { deep: true })

  function updatePrefs(partial: Partial<UserPreferences>) {
    prefs.value = { ...prefs.value, ...partial }
  }

  function toggleFavorite(code: string) {
    const idx = prefs.value.favoriteStocks.indexOf(code)
    if (idx === -1) {
      prefs.value.favoriteStocks.push(code)
    } else {
      prefs.value.favoriteStocks.splice(idx, 1)
    }
  }

  function isFavorite(code: string) {
    return prefs.value.favoriteStocks.includes(code)
  }

  function reset() {
    prefs.value = { ...defaultPrefs }
  }

  return {
    prefs,
    updatePrefs,
    toggleFavorite,
    isFavorite,
    reset,
  }
})