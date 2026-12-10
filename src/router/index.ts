import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/today' },
  { path: '/today', name: 'today', component: () => import('@/pages/TodayView.vue') },
  { path: '/history', name: 'history', component: () => import('@/pages/HistoryView.vue') },
  { path: '/stock/:code', name: 'stock', component: () => import('@/pages/StockView.vue'), props: true },
  { path: '/sector', name: 'sector', component: () => import('@/pages/SectorView.vue') },
  { path: '/strategy', name: 'strategy', component: () => import('@/pages/StrategyView.vue') },
  { path: '/screen', name: 'screen', component: () => import('@/pages/ScreenView.vue') },
  { path: '/rank', name: 'rank', component: () => import('@/pages/RankView.vue') },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

export default router