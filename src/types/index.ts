// 核心类型定义

export interface StockBasic {
  code: string
  name: string
  market: 'SH' | 'SZ' | 'BJ'
  industry?: string
  concept?: string[]
  listDate?: string
}

export interface Quote {
  code: string
  name: string
  price: number
  change: number
  changePct: number
  open: number
  high: number
  low: number
  preClose: number
  volume: number
  amount: number
  turnover: number
  pe?: number
  pb?: number
  marketCap?: number
  timestamp: number
}

export interface KLine {
  date: string
  open: number
  close: number
  high: number
  low: number
  volume: number
  amount: number
  ma5?: number
  ma10?: number
  ma20?: number
  ma60?: number
  ma250?: number
}

export interface ScreenCondition {
  id: string
  label: string
  type: 'range' | 'select' | 'multi' | 'boolean'
  key: string
  default?: any
  options?: { label: string; value: any }[]
  min?: number
  max?: number
  step?: number
}

export interface ScreenResult {
  code: string
  name: string
  score: number
  price: number
  changePct: number
  matched: string[]
  tags: string[]
}

export interface SectorData {
  name: string
  code: string
  changePct: number
  stocks: number
  leadingStocks: { code: string; name: string; changePct: number }[]
}

export interface Strategy {
  id: string
  name: string
  description: string
  conditions: ScreenCondition[]
  backtest?: BacktestResult
}

export interface BacktestResult {
  annualReturn: number
  maxDrawdown: number
  sharpeRatio: number
  winRate: number
  trades: number
  equityCurve: { date: string; value: number }[]
}

export interface RankItem {
  rank: number
  code: string
  name: string
  price: number
  changePct: number
  volume: number
  amount: number
  turnover: number
}

export type TabType = 'today' | 'history' | 'stock' | 'sector' | 'strategy' | 'screen' | 'rank'

export interface UserPreferences {
  theme: 'dark' | 'light'
  autoRefresh: boolean
  refreshInterval: number
  defaultDate: string
  favoriteStocks: string[]
}