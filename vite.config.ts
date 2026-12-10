import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import Pages from 'vite-plugin-pages'
import path from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiBase = env.VITE_API_BASE || 'https://push2.eastmoney.com'

  return {
    plugins: [
      vue(),
      Pages({
        dirs: 'src/pages',
        extensions: ['vue'],
        routeStyle: 'nuxt',
        extendRoute(route) {
          if (route.path === '/') {
            return { ...route, name: 'home', path: '/today' }
          }
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiBase,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api/, ''),
        },
      },
    },
  }
})