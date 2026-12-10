// 统一 API 客户端 - 对接免费数据源 (AKShare / 东方财富 / 新浪)
import type { Quote, KLine, ScreenCondition, ScreenResult, SectorData, Strategy, BacktestResult, RankItem } from '@/types'

const BASE_URL = import.meta.env.VITE_API_BASE || '/api'

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>
}

function buildUrl(path: string, params?: Record<string, any>): string {
  const url = new URL(`${BASE_URL}${path}`, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v))
    })
  }
  return url.toString()
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, ...fetchOptions } = options
  const url = buildUrl(path, params)

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
    ...fetchOptions,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(err.message || `HTTP ${res.status}`)
  }

  return res.json()
}

export const api = {
  get: <T>(path: string, params?: Record<string, any>) => request<T>(path, { method: 'GET', params }),
  post: <T>(path: string, body: any) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
}

// ===== 行情接口 =====
export const marketApi = {
  // 实时行情（批量）
  realtime: (codes: string[]) =>
    api.get<Quote[]>('/market/realtime', { codes: codes.join(',') }),

  // 历史 K 线
  kline: (code: string, period: 'daily' | 'weekly' | 'monthly' = 'daily', count = 200) =>
    api.get<KLine[]>('/market/kline', { code, period, count }),

  // 分时线
  minute: (code: string, date?: string) =>
    api.get<{ time: string; price: number; volume: number }[]>('/market/minute', { code, date }),

  // 涨跌幅排行
  rank: (type: 'gain' | 'loss' | 'volume' | 'amount' | 'turnover', limit = 50) =>
    api.get<RankItem[]>('/market/rank', { type, limit }),

  // 板块行情
  sectors: () => api.get<SectorData[]>('/market/sectors'),

  // 个股详情
  stockDetail: (code: string) => api.get<any>(`/market/stock/${code}`),
}

// ===== 选股/筛选接口 =====
export const screenApi = {
  // 获取所有可用筛选条件
  conditions: () => api.get<ScreenCondition[]>('/screen/conditions'),

  // 执行筛选（支持分页）
  run: (conditions: Record<string, any>, date?: string, page = 1, limit = 20) =>
    api.post<{ data: ScreenResult[]; total: number; page: number; limit: number; totalPages: number }>('/screen/run', { conditions, date, page, limit }),

  // 预设策略
  strategies: () => api.get<Strategy[]>('/screen/strategies'),

  // 回测
  backtest: (strategyId: string, startDate: string, endDate: string) =>
    api.post<BacktestResult>('/screen/backtest', { strategyId, startDate, endDate }),
}

// ===== 基本面接口 =====
export const fundamentalApi = {
  // 财务指标
  financial: (code: string) => api.get<any>(`/fundamental/financial/${code}`),

  // 分红送配
  dividend: (code: string) => api.get<any[]>(`/fundamental/dividend/${code}`),

  // 融资融券
  margin: (code: string) => api.get<any>(`/fundamental/margin/${code}`),

  // 股东户数
  holders: (code: string) => api.get<any[]>(`/fundamental/holders/${code}`),
}

// ===== 资金流接口 =====
export const flowApi = {
  // 大单净流入
  largeOrder: (code: string, days = 10) =>
    api.get<any[]>(`/flow/large-order/${code}`, { days }),

  // 主力净流入
  mainForce: (code: string, days = 10) =>
    api.get<any[]>(`/flow/main-force/${code}`, { days }),

  // 板块资金流
  sectorFlow: (sectorCode: string, days = 10) =>
    api.get<any[]>(`/flow/sector/${sectorCode}`, { days }),
}

// ===== 新闻/公告 =====
export const newsApi = {
  // 个股新闻
  stockNews: (code: string, limit = 20) =>
    api.get<any[]>(`/news/stock/${code}`, { limit }),

  // 板块新闻
  sectorNews: (sectorCode: string, limit = 20) =>
    api.get<any[]>(`/news/sector/${sectorCode}`, { limit }),

  // 大盘要闻
  marketNews: (limit = 30) =>
    api.get<any[]>(`/news/market`, { limit }),
}