# StockLab - 量化投研工作台

一个基于 Vue 3 + TypeScript + Vite 构建的现代化 A 股量化投研网站，参考 `stock.khyron.cn` 设计风格，功能更全、代码更干净、完全开源。

![StockLab](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite)
![UnoCSS](https://img.shields.io/badge/UnoCSS-65-0A0D18?logo=unocss)
![Pinia](https://img.shields.io/badge/Pinia-2.3-FFD859?logo=pinia)
![ECharts](https://img.shields.io/badge/ECharts-5.6-30BAE7?logo=apacheecharts)

---

## ✨ 核心功能

| 页面 | 功能描述 |
|------|----------|
| **每日筛选** | MA5上穿年线、早盘涨停未破板、板块扎堆跨期追踪 |
| **历史复盘** | 历史筛选记录回测、策略有效性验证 |
| **个股详情** | K线图(日/周/月)、基本面、技术指标、资金流、新闻 |
| **板块分析** | 概念/行业/地域板块轮动、龙头股挖掘、跨期追踪 |
| **策略管理** | 内置量化策略、参数配置、历史回测、权益曲线 |
| **自定义选股** | 可视化条件组合器、实时筛选、结果导出 |
| **排行榜** | 涨跌幅、成交量/额、换手率、资金流向多维排名 |

---

## 🎨 设计系统

- **深色量化风**：专业的金融终端配色
- **CSS Variables**：完整的设计令牌系统
- **UnoCSS 原子化**：开发效率极高，按需生成
- **响应式布局**：桌面端网格 + 移动端底部导航 + 抽屉式交互
- **字体**：Space Grotesk + Noto Sans SC + JetBrains Mono

---

## 🛠️ 技术栈

| 分类 | 技术选型 |
|------|----------|
| 框架 | Vue 3.5 (Composition API + `<script setup>`) |
| 语言 | TypeScript 5.7 (严格模式) |
| 构建 | Vite 6 (Rolldown) |
| 路由 | Vue Router 4 (文件式路由 `vite-plugin-pages`) |
| 状态 | Pinia 2 (模块化 Store) |
| 样式 | UnoCSS 65 + CSS Variables |
| 图标 | Iconify (Carbon + MDI) |
| 图表 | Apache ECharts 5 |
| 工具库 | @vueuse/core |
| 数据源 | AKShare / 东方财富公开 API (需自行部署后端代理) |

---

## 🚀 快速开始

### 环境要求
- Node.js 20+ (推荐 22 LTS)
- pnpm 9+ (已配置 npmmirror 镜像源)

### 安装依赖
```bash
pnpm install
```

### 开发模式
```bash
pnpm dev
```
访问 http://localhost:5173

### 生产构建
```bash
pnpm build
```
产物在 `dist/` 目录

### 预览构建产物
```bash
pnpm preview
```

---

## 📦 项目结构

```
stock-lab/
├── public/                 # 静态资源
├── src/
│   ├── api/                # API 接口层
│   │   └── client.ts       # 统一请求客户端 + 业务接口
│   ├── components/         # 通用组件
│   │   ├── Layout.vue      # 主布局(导航/页脚/移动端抽屉)
│   │   ├── DataTable.vue   # 可排序/筛选/高亮表格
│   │   ├── StockCard.vue   # 股票卡片(移动端列表)
│   │   ├── MetricCard.vue  # 指标卡片
│   │   ├── ChartWrapper.vue# ECharts 封装
│   │   └── DatePicker.vue  # 日期选择器(快捷/自定义)
│   ├── pages/              # 页面 (文件式路由)
│   │   ├── TodayView.vue   # 每日筛选看板
│   │   ├── HistoryView.vue # 历史复盘
│   │   ├── StockView.vue   # 个股详情
│   │   ├── SectorView.vue  # 板块分析
│   │   ├── StrategyView.vue# 策略管理
│   │   ├── ScreenView.vue  # 自定义选股器
│   │   └── RankView.vue    # 排行榜
│   ├── stores/             # Pinia 状态管理
│   │   ├── market.ts       # 行情数据
│   │   ├── screening.ts    # 筛选条件/结果
│   │   └── user.ts         # 用户偏好
│   ├── styles/
│   │   └── variables.css   # 设计系统 CSS Variables
│   ├── types/
│   │   └── index.ts        # TypeScript 类型定义
│   ├── App.vue             # 根组件
│   ├── main.ts             # 入口
│   └── vite-env.d.ts       # 类型声明
├── index.html
├── vite.config.ts
├── uno.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 🔌 数据源对接

项目预留了标准 API 接口层 (`src/api/client.ts`)，需自行部署后端代理服务（推荐 Cloudflare Workers / Vercel Functions / 自建 Node/Python 服务）。

### 推荐免费数据源

| 数据类型 | 推荐来源 | 部署建议 |
|----------|----------|----------|
| 实时/历史行情 | AKShare (Python) / 东方财富公开 API | Cloudflare Workers 定时缓存 |
| 基本面/财务 | AKShare / Tushare 社区版 | 定时任务入库 |
| 资金流/龙虎榜 | AKShare / 东方财富 | 实时代理 |
| 板块/概念 | AKShare / 同花顺公开 | 定时更新 |
| 新闻/公告 | 东方财富 / 新浪财经 RSS | RSS 聚合 |

### 后端代理示例 (Cloudflare Workers)

```typescript
// workers/api/index.ts
export default {
  async fetch(req, env) {
    const url = new URL(req.url)
    const path = url.pathname.replace('/api', '')

    // 实时行情 - 东方财富
    if (path === '/market/realtime') {
      const codes = url.searchParams.get('codes')?.split(',') || []
      const data = await fetchEastmoneyRealtime(codes)
      return Response.json(data)
    }

    // K线 - AKShare
    if (path === '/market/kline') {
      const code = url.searchParams.get('code')
      const period = url.searchParams.get('period') || 'daily'
      const data = await fetchAKShareKline(code, period)
      return Response.json(data)
    }

    return new Response('Not Found', { status: 404 })
  }
}
```

---

## 🌐 部署上线

### Vercel (推荐，零配置)
1. Fork 仓库到 GitHub
2. Vercel 导入项目
3. 添加环境变量 `VITE_API_BASE` = 你的后端 API 地址
4. 部署完成，获得 `https://your-project.vercel.app`

### Cloudflare Pages
1. 连接 GitHub 仓库
2. 构建命令：`pnpm build`
3. 输出目录：`dist`
4. 环境变量同 Vercel

### Netlify / GitHub Pages / 传统服务器
同理，配置构建命令和输出目录即可。

---

## 🎯 开发指南

### 添加新页面
在 `src/pages/` 创建 `.vue` 文件，自动生成路由：
```vue
<!-- src/pages/NewPage.vue -->
<script setup>
// 页面逻辑
</script>
<template>
  <Layout>
    <div class="container">内容</div>
  </Layout>
</template>
```

### 添加新 API
在 `src/api/client.ts` 扩展：
```typescript
export const newApi = {
  getData: (params) => api.get('/new/endpoint', params)
}
```

### 自定义主题色
修改 `uno.config.ts` 中的 `presetTheme` 配置。

### 使用图标
```vue
<i class="i-carbon-chart-line" />  <!-- Carbon 图标 -->
<i class="i-mdi-account" />        <!-- MDI 图标 -->
```

---

## 📝 待办 / 路线图

- [ ] 接入真实数据源 (AKShare Worker 示例)
- [ ] WebSocket 实时行情推送
- [ ] 策略回测引擎 (WebWorker 计算)
- [ ] 个股技术指标完整实现 (MACD/KDJ/BOLL 等)
- [ ] 资金流向可视化 (主力/散户/大单)
- [ ] 板块热力图
- [ ] 自定义布局/看板保存
- [ ] 用户系统 (登录/收藏/通知)
- [ ] 移动端 PWA 支持
- [ ] 单元测试 / E2E 测试

---

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feat/amazing-feature`
3. 提交更改：`git commit -m 'feat: add amazing feature'`
4. 推送分支：`git push origin feat/amazing-feature`
5. 发起 Pull Request

---

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE)

---

## 🙏 致谢

- 设计参考：[stock.khyron.cn](https://stock.khyron.cn) (妈妈咪呀 · A股每日筛选)
- 数据源：[AKShare](https://github.com/akfamily/akshare) / 东方财富公开 API
- 图标：[Iconify](https://iconify.design) / [Carbon](https://carbondesignsystem.com) / [MDI](https://materialdesignicons.com)
- 字体：Google Fonts (Space Grotesk / Noto Sans SC / JetBrains Mono)

---

**Star ⭐ 收藏，构建属于你的量化投研终端！** 
