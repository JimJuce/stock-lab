<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useUserStore } from '@/stores/user'
import DatePicker from '@/components/DatePicker.vue'

const router = useRouter()
const userStore = useUserStore()

const mobileMenuOpen = ref(false)

const tabs: { name: string; path: string; icon: string }[] = [
  { name: '每日筛选', path: '/today', icon: 'i-carbon-data-table' },
  { name: '历史复盘', path: '/history', icon: 'i-carbon-history' },
  { name: '板块分析', path: '/sector', icon: 'i-carbon-diagram' },
  { name: '策略管理', path: '/strategy', icon: 'i-carbon-strategy' },
  { name: '自定义选股', path: '/screen', icon: 'i-carbon-filter' },
  { name: '排行榜', path: '/rank', icon: 'i-carbon-chart-bar' },
]

const navTo = (path: string) => {
  router.push(path)
  mobileMenuOpen.value = false
}

const isMobile = computed(() => window.innerWidth <= 768)

let timer: number
onMounted(() => {
  const update = () => {
    const el = document.getElementById('clock')
    if (el) el.textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  }
  update()
  timer = window.setInterval(update, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <!-- Desktop Header -->
    <header class="site-header hidden lg:sticky top-0 z-40 border-b border-border bg-[#080b16cc] backdrop-blur-[18px] bg-[0.8] saturate-150 shadow-[0_4px_24px_#00000073]">
      <div class="header-inner flex flex-wrap items-center gap-4.5 max-w-[1340px] mx-auto px-6 py-2.5">
        <div class="brand flex items-center gap-2.5 text-text font-bold" @click="navTo('/today')">
          <div class="brand-mark grid place-items-center w-8 h-8 rounded-[9px] border border-[#00e5ff59] bg-gradient-to-br from-[#ff2e9333] to-[#00e5ff29] shadow-[0_0_16px_#00e5ff2e,inset_0_0_12px_#ff2e9326]">
            <i class="i-carbon-chart-line w-5 h-5 text-cyan" />
          </div>
          <div>
            <span class="brand-title text-[16px] leading-[1.1]">StockLab</span>
            <span class="brand-sub mono block letter-[.12em] text-cyan opacity-85 text-[10px]">Quant Research</span>
          </div>
        </div>

        <nav class="main-nav flex items-center gap-1.5" v-show="!isMobile">
          <router-link
            v-for="tab in tabs"
            :key="tab.path"
            :to="tab.path"
            class="nav-link px-3 py-1.5 rounded-[8px] border border-transparent text-text-dim text-[13px] font-medium transition-all duration-160 hover:text-text hover:bg-[#ffffff0a]"
            custom
            v-slot="{ isActive, navigate }"
          >
            <a
              class="flex items-center gap-1.5"
              @click="navigate"
              href="javascript:void(0)"
            >
              <i :class="tab.icon" class="w-4 h-4 mr-1.5" />
              {{ tab.name }}
              <i v-if="isActive" class="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-[2px] bg-gradient-to-r from-magenta to-cyan rounded-full" />
            </a>
          </router-link>
        </nav>

        <div class="header-right flex items-center gap-2.5 ml-auto">
          <DatePicker v-model="userStore.prefs.defaultDate" class="hidden lg:block" />

          <div class="edition-pill flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#00e5ff40] bg-[#00e5ff14] text-cyan mono text-[12px]">
            <span class="edition-dot w-1.5 h-1.5 rounded-full bg-cyan shadow-[0_0_8px_#00e5ff]" />
            <span>Beta</span>
          </div>

          <div class="stats-pill flex items-center gap-1.75 px-2.5 py-1 rounded-full border border-[#00d68f47] bg-[#0f162ae6] text-text-dim mono text-[12px]">
            <span class="live-dot w-1.5 h-1.5 rounded-full bg-down shadow-[0_0_8px_#00d68f] animate-live-pulse" />
            <span>实时</span>
            <span class="sep opacity-35">|</span>
            <span class="text-cyan">已连接</span>
          </div>
        </div>

        <!-- Mobile menu button -->
        <button
          v-show="isMobile"
          @click="mobileMenuOpen = true"
          class="mobile-search-btn w-9 h-9 flex items-center justify-center rounded-[9px] border border-[#00e5ff4d] bg-[#0f162ae6] text-cyan"
        >
          <i class="i-carbon-menu w-5 h-5" />
        </button>
      </div>
    </header>

    <!-- Mobile Bottom Nav -->
    <nav class="bottom-nav fixed bottom-0 left-0 right-0 z-70 grid grid-cols-4 bg-[#080b16eb] border-t border-[#00e5ff40] backdrop-blur-[18px] bg-[0.92] saturate-160 shadow-[0_-8px_28px_#0000008c] pb-safe lg:hidden" style="padding-bottom: env(safe-area-inset-bottom);">
      <router-link
        v-for="tab in tabs"
        :key="tab.path"
        :to="tab.path"
        class="bottom-nav-item flex flex-col items-center justify-center gap-0.5 min-h-[46px] text-text-dim text-[11px] font-medium transition-all duration-140"
        custom
        v-slot="{ isActive, navigate }"
      >
        <a
          class="flex flex-col items-center justify-center gap-0.5 min-h-[46px] w-full"
          @click="navigate"
          href="javascript:void(0)"
        >
          <i :class="tab.icon" class="w-5 h-5" />
          {{ tab.name }}
          <template v-if="isActive">
            <div class="absolute top-0 left-[24%] right-[24%] h-[2px] bg-gradient-to-r from-magenta to-cyan rounded-full" />
          </template>
        </a>
      </router-link>
    </nav>

    <!-- Mobile Drawer -->
    <div v-if="mobileMenuOpen" class="mobile-search-backdrop fixed inset-0 z-80 bg-[#04060eb8] backdrop-blur-[8px] flex items-start justify-center p-3 lg:hidden" @click.self="mobileMenuOpen = false">
      <div class="mobile-search-drawer w-full max-w-[520px] rounded-lg border border-[#00e5ff61] bg-[#0c101ffa] p-3 shadow-[0_20px_50px_#000000bf,0_0_20px_#00e5ff24]">
        <div class="flex justify-between items-center mb-3">
          <h3 class="text-text font-semibold">导航菜单</h3>
          <button @click="mobileMenuOpen = false" class="p-1 rounded hover:bg-white/5 text-muted hover:text-cyan">
            <i class="i-carbon-close w-5 h-5" />
          </button>
        </div>
        <nav class="space-y-1">
          <router-link
            v-for="tab in tabs"
            :key="tab.path"
            :to="tab.path"
            @click="mobileMenuOpen = false"
            class="flex items-center gap-3 px-3 py-3 rounded-md text-text-dim hover:text-text hover:bg-[#00e5ff14] transition-colors"
          >
            <i :class="tab.icon" class="w-5 h-5 text-cyan" />
            {{ tab.name }}
          </router-link>
        </nav>
        <div class="mt-4 pt-4 border-t border-border">
          <div class="flex items-center gap-2 text-text-dim text-sm">
            <i class="i-carbon-theme w-5 h-5" />
            <span>深色模式</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="site-footer flex flex-wrap justify-between items-center gap-2.5 max-w-[1340px] mx-auto px-6 py-9 text-[12px] text-muted">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="mono">StockLab</span>
        <span class="opacity-35">|</span>
        <span>量化投研工作台</span>
        <span class="opacity-35">|</span>
        <a href="https://github.com" target="_blank" class="hover:text-cyan">开源</a>
      </div>
      <div class="footer-stats flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-full border border-border bg-[#0f1322c7] text-[12px]">
        <span class="stat-item flex items-center gap-1">
          <span class="stat-dot w-1.5 h-1.5 rounded-full bg-down shadow-[0_0_6px_#00d68f]" />
          <span>数据正常</span>
        </span>
        <span class="stat-sep opacity-35">|</span>
        <span class="stat-item flex items-center gap-1 mono">
          <span id="clock"></span>
        </span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
@media (width <= 768px) {
  .site-footer { padding-bottom: calc(84px + env(safe-area-inset-bottom)); }
}
</style>