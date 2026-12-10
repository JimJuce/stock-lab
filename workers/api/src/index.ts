// Cloudflare Workers API 代理 - 支持东方财富、新浪、AKShare 兼容接口
// 部署: cd workers/api && npx wrangler deploy

interface Env {
  CACHE: KVNamespace;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json; charset=utf-8',
};

async function fetchWithCache(env: Env, key: string, fetcher: () => Promise<Response>, ttl = 30) {
  const cached = await env.CACHE.get(key, { type: 'json' });
  if (cached) return new Response(JSON.stringify(cached), { headers: CORS_HEADERS });

  const res = await fetcher();
  if (res.ok) {
    const data = await res.json();
    await env.CACHE.put(key, JSON.stringify(data), { expirationTtl: ttl });
    return new Response(JSON.stringify(data), { headers: CORS_HEADERS });
  }
  return res;
}

// 东方财富 - 实时行情
async function fetchRealtimeEastmoney(codes: string[]) {
  const codeStr = codes.map(c => (c.startsWith('6') ? `1.${c}` : `0.${c}`)).join(',');
  const url = `https://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&invt=2&fields=f43,f57,f58,f169,f170,f46,f44,f51,f168,f47,f164,f163,f116,f60,f45,f52,f50,f48,f167,f117,f71,f161,f49,f530,f135,f136,f137,f138,f139,f141,f142,f144,f145,f147,f148,f140,f143,f146,f149,f55,f62,f162,f92,f173,f104,f105,f106,f107,f175,f174&secids=${codeStr}&_=${Date.now()}`;
  const res = await fetch(url, { headers: { Referer: 'https://quote.eastmoney.com/' } });
  const data = await res.json();
  return data.data?.diff?.map((d: any) => ({
    code: d.f12,
    name: d.f14,
    price: d.f43 / 100,
    change: d.f169 / 100,
    changePct: d.f170 / 100,
    open: d.f46 / 100,
    high: d.f44 / 100,
    low: d.f45 / 100,
    preClose: d.f60 / 100,
    volume: d.f47,
    amount: d.f48,
    turnover: d.f168 / 100,
    pe: d.f167 ? d.f167 / 100 : null,
    pb: d.f164 ? d.f164 / 100 : null,
    marketCap: d.f116,
    timestamp: Date.now(),
  })) || [];
}

// 东方财富 - K线
async function fetchKlineEastmoney(code: string, period: 'daily' | 'weekly' | 'monthly' = 'daily') {
  const market = code.startsWith('6') ? 1 : 0;
  const pmap = { daily: 101, weekly: 102, monthly: 103 };
  const url = `https://push2his.eastmoney.com/api/qt/stock/kline/get?secid=${market}.${code}&fields1=f1,f2,f3,f4,f5,f6&fields2=f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61&klt=${pmap[period]}&fqt=1&end=20500101&lmt=1000&_=${Date.now()}`;
  const res = await fetch(url, { headers: { Referer: 'https://quote.eastmoney.com/' } });
  const data = await res.json();
  return data.data?.klines?.map((line: string) => {
    const [date, open, close, high, low, volume, amount, , , , , ma5, ma10, ma20, ma60, ma250] = line.split(',');
    return { date, open: +open, close: +close, high: +high, low: +low, volume: +volume, amount: +amount, ma5: +ma5 || null, ma10: +ma10 || null, ma20: +ma20 || null, ma60: +ma60 || null, ma250: +ma250 || null };
  }) || [];
}

// 东方财富 - 排行榜
async function fetchRankEastmoney(type: 'gain' | 'loss' | 'volume' | 'amount' | 'turnover' = 'gain', limit = 100) {
  const typeMap = { gain: 1, loss: 2, volume: 3, amount: 4, turnover: 5 };
  const url = `https://push2.eastmoney.com/api/qt/clist/get?pn=1&pz=${limit}&po=1&np=1&ut=bd1d9ddb04089700cf9c27f6f7426281&fltt=2&invt=2&fid=f3&fs=m:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23,m:0+t:81+s:2048&fields=f12,f14,f3,f2,f4,f5,f6,f7,f8,f9,f10,f11,f12,f13,f14,f15,f16,f17,f18,f20,f21,f23,f24,f25,f26,f22,f33,f11,f62,f128,f136,f152,f45,f46,f47,f48,f60,f16,f17,f18&_=${Date.now()}`;
  const res = await fetch(url, { headers: { Referer: 'https://quote.eastmoney.com/' } });
  const data = await res.json();
  return data.data?.diff?.map((d: any) => ({
    rank: 0,
    code: d.f12,
    name: d.f14,
    price: d.f2 / 100,
    changePct: d.f3 / 100,
    volume: d.f5,
    amount: d.f6,
    turnover: d.f8 / 100,
  })) || [];
}

// 东方财富 - 板块
async function fetchSectorsEastmoney() {
  const url = `https://push2.eastmoney.com/api/qt/clist/get?pn=1&pz=100&po=1&np=1&ut=bd1d9ddb04089700cf9c27f6f7426281&fltt=2&invt=2&fid=f3&fs=m:90+t:2+f:!50&fields=f12,f14,f2,f3,f4,f5,f6,f7,f8,f9,f10,f11,f12,f13,f14,f15,f16,f17,f18,f20,f21,f23,f24,f25,f26,f22,f33,f11,f62,f128,f136,f152,f45,f46,f47,f48,f60,f16,f17,f18&_=${Date.now()}`;
  const res = await fetch(url, { headers: { Referer: 'https://quote.eastmoney.com/' } });
  const data = await res.json();
  return data.data?.diff?.map((d: any) => ({
    name: d.f14,
    code: d.f12,
    changePct: d.f3 / 100,
    stocks: 0,
    leadingStocks: [],
  })) || [];
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // CORS 预检
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    try {
      // 实时行情
      if (url.pathname === '/api/realtime') {
        const codes = url.searchParams.get('codes')?.split(',') || [];
        const data = await fetchWithCache(env, `realtime:${codes.join(',')}`, () => fetchRealtimeEastmoney(codes), 10);
        return data;
      }

      // K线
      if (url.pathname === '/api/kline') {
        const code = url.searchParams.get('code') || '';
        const period = (url.searchParams.get('period') as 'daily' | 'weekly' | 'monthly') || 'daily';
        const data = await fetchWithCache(env, `kline:${code}:${period}`, () => fetchKlineEastmoney(code, period), 60);
        return data;
      }

      // 排行榜
      if (url.pathname === '/api/rank') {
        const type = (url.searchParams.get('type') as 'gain' | 'loss' | 'volume' | 'amount' | 'turnover') || 'gain';
        const limit = parseInt(url.searchParams.get('limit') || '100');
        const data = await fetchWithCache(env, `rank:${type}:${limit}`, () => fetchRankEastmoney(type, limit), 30);
        return data;
      }

      // 板块
      if (url.pathname === '/api/sector') {
        const data = await fetchWithCache(env, 'sectors', fetchSectorsEastmoney, 300);
        return data;
      }

      // 筛选条件（模拟）
      if (url.pathname === '/api/screen/conditions') {
        return new Response(JSON.stringify([
          { id: 'pe', label: '市盈率', type: 'range', key: 'pe', min: 0, max: 100, step: 1, default: 30 },
          { id: 'pb', label: '市净率', type: 'range', key: 'pb', min: 0, max: 10, step: 0.1, default: 3 },
          { id: 'turnover', label: '换手率', type: 'range', key: 'turnover', min: 0, max: 50, step: 0.5, default: 5 },
          { id: 'marketCap', label: '市值', type: 'select', key: 'marketCap', options: [{ label: '小盘 < 100亿', value: 'small' }, { label: '中盘 100-500亿', value: 'mid' }, { label: '大盘 > 500亿', value: 'large' }] },
          { id: 'industry', label: '行业', type: 'multi', key: 'industry', options: [{ label: '半导体', value: 'semiconductor' }, { label: '新能源', value: 'newenergy' }, { label: '医药', value: 'medical' }, { label: '银行', value: 'bank' }] },
          { id: 'ma_above', label: '站上均线', type: 'select', key: 'ma_above', options: [{ label: 'MA5', value: 'ma5' }, { label: 'MA10', value: 'ma10' }, { label: 'MA20', value: 'ma20' }, { label: 'MA60', value: 'ma60' }] },
          { id: 'volume_ratio', label: '量比', type: 'range', key: 'volume_ratio', min: 0.5, max: 10, step: 0.1, default: 1.5 },
        ]), { headers: CORS_HEADERS });
      }

      // 执行筛选（模拟）
      if (url.pathname === '/api/screen/run') {
        const body = await request.json().catch(() => ({}));
        const mockResults = Array.from({ length: 20 }, (_, i) => ({
          code: (i < 10 ? '000' : '600') + String(1000 + i).slice(1),
          name: `测试股票${i + 1}`,
          score: Math.floor(Math.random() * 40) + 60,
          price: +(Math.random() * 100 + 10).toFixed(2),
          changePct: +(Math.random() * 10 - 5).toFixed(2),
          matched: ['PE<30', '换手>3%'],
          tags: Math.random() > 0.7 ? ['strict'] : [],
        }));
        return new Response(JSON.stringify(mockResults), { headers: CORS_HEADERS });
      }

      // 预设策略
      if (url.pathname === '/api/screen/strategies') {
        return new Response(JSON.stringify([
          { id: 'value', name: '价值投资', description: '低估值+高分红+低负债', conditions: [] },
          { id: 'growth', name: '成长股', description: '高增速+高ROE+机构持仓增加', conditions: [] },
          { id: 'momentum', name: '动量策略', description: '强趋势+放量突破+相对强弱', conditions: [] },
          { id: 'turnaround', name: '业绩反转', description: '扭亏为盈+预告上修+低位放量', conditions: [] },
        ]), { headers: CORS_HEADERS });
      }

      // 回测（模拟）
      if (url.pathname === '/api/screen/backtest') {
        const body = await request.json().catch(() => ({}));
        return new Response(JSON.stringify({
          annualReturn: +(Math.random() * 30 + 5).toFixed(2),
          maxDrawdown: -(Math.random() * 20 + 5).toFixed(2),
          sharpeRatio: +(Math.random() * 1.5 + 0.8).toFixed(2),
          winRate: +(Math.random() * 20 + 50).toFixed(1),
          trades: Math.floor(Math.random() * 100) + 50,
          equityCurve: Array.from({ length: 252 }, (_, i) => ({ date: new Date(2024, 0, i).toISOString().split('T')[0], value: 1 + Math.random() * 0.5 })),
        }), { headers: CORS_HEADERS });
      }

      return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404, headers: CORS_HEADERS });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: CORS_HEADERS });
    }
  },
};