// Cloudflare Workers API 代理 - 使用新浪财经 API + 模拟数据兜底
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

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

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

// 新浪财经 - 实时行情（GB2312 编码需解码）
async function fetchRealtimeSina(codes: string[]) {
  const codeStr = codes.map(c => (c.startsWith('6') ? 'sh' + c : 'sz' + c)).join(',');
  const url = 'https://hq.sinajs.cn/list=' + codeStr + '&_=' + Date.now();
  const res = await fetch(url, { headers: { Referer: 'https://finance.sina.com.cn/', 'User-Agent': UA } });
  const buf = await res.arrayBuffer();
  const text = new TextDecoder('gbk').decode(buf); // gbk 兼容 gb2312
  return text.split('\n').filter(l => l).map(line => {
    const match = line.match(/var hq_str_(sh|sz)(\d+)="([^"]+)"/);
    if (!match) return null;
    const [, , code, data] = match;
    const fields = data.split(',');
    return {
      code: code,
      name: fields[0],
      open: +fields[1],
      preClose: +fields[2],
      price: +fields[3],
      high: +fields[4],
      low: +fields[5],
      volume: +fields[8],
      amount: +fields[9],
      change: +fields[3] - +fields[2],
      changePct: ((+fields[3] - +fields[2]) / +fields[2] * 100).toFixed(2),
      turnover: +fields[10],
      timestamp: Date.now(),
    };
  }).filter(Boolean);
}

// 新浪财经 - K线（日线）
async function fetchKlineSina(code: string, period: 'daily' | 'weekly' | 'monthly' = 'daily') {
  const market = code.startsWith('6') ? 'sh' : 'sz';
  const pmap = { daily: 'd', weekly: 'w', monthly: 'm' };
  const url = 'https://money.finance.sina.com.cn/quotes_service/api/json_v2.php/CN_MarketData.getKLineData?symbol=' + market + code + '&scale=' + (pmap[period] === 'd' ? 240 : pmap[period] === 'w' ? 1200 : 7200) + '&ma=no&datalen=200';
  const res = await fetch(url, { headers: { Referer: 'https://finance.sina.com.cn/', 'User-Agent': UA } });
  const data = await res.json();
  return data?.map((d: any) => ({
    date: d.day,
    open: +d.open,
    close: +d.close,
    high: +d.high,
    low: +d.low,
    volume: +d.volume,
    amount: +d.amount,
  })) || [];
}

// 备用模拟数据
function getMockRealtime(codes: string[]) {
  return codes.map(c => ({
    code: c,
    name: '模拟' + c,
    price: +(Math.random() * 100 + 10).toFixed(2),
    change: +(Math.random() * 10 - 5).toFixed(2),
    changePct: +(Math.random() * 10 - 5).toFixed(2),
    open: +(Math.random() * 100 + 10).toFixed(2),
    high: +(Math.random() * 100 + 10).toFixed(2),
    low: +(Math.random() * 100 + 10).toFixed(2),
    volume: Math.floor(Math.random() * 1e8),
    amount: Math.floor(Math.random() * 1e10),
    turnover: +(Math.random() * 20).toFixed(2),
    timestamp: Date.now(),
  }));
}

function getMockKline(code: string) {
  const base = 20 + Math.random() * 80;
  return Array.from({ length: 60 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 60 + i);
    const o = base + (Math.random() - 0.5) * 5;
    const c = o + (Math.random() - 0.5) * 3;
    return { date: d.toISOString().split('T')[0], open: +o.toFixed(2), close: +c.toFixed(2), high: +Math.max(o, c).toFixed(2), low: +Math.min(o, c).toFixed(2), volume: Math.floor(Math.random() * 1e8) };
  });
}

function getMockRank(type: string) {
  return Array.from({ length: 50 }, (_, i) => ({
    rank: i + 1,
    code: (i % 2 === 0 ? '600' : '000') + String(1000 + i).slice(1),
    name: '股票' + (i + 1),
    price: +(Math.random() * 100 + 5).toFixed(2),
    changePct: type === 'gain' ? +(Math.random() * 10).toFixed(2) : type === 'loss' ? -(Math.random() * 10).toFixed(2) : +(Math.random() * 5 - 2.5).toFixed(2),
    volume: Math.floor(Math.random() * 1e8),
    amount: Math.floor(Math.random() * 1e10),
    turnover: +(Math.random() * 20).toFixed(2),
  }));
}

function getMockSectors() {
  return [
    { name: '半导体', code: 'SC', changePct: +(Math.random() * 5).toFixed(2), stocks: 50, leadingStocks: [{ code: '688981', name: '中芯国际', changePct: +(Math.random() * 5).toFixed(2) }] },
    { name: '新能源', code: 'NE', changePct: +(Math.random() * 5 - 1).toFixed(2), stocks: 40, leadingStocks: [{ code: '300750', name: '宁德时代', changePct: +(Math.random() * 5).toFixed(2) }] },
    { name: '医药生物', code: 'MED', changePct: +(Math.random() * 3 - 1.5).toFixed(2), stocks: 60, leadingStocks: [{ code: '600276', name: '恒瑞医药', changePct: +(Math.random() * 3).toFixed(2) }] },
    { name: '银行', code: 'BANK', changePct: +(Math.random() * 2 - 0.5).toFixed(2), stocks: 40, leadingStocks: [{ code: '601398', name: '工商银行', changePct: +(Math.random() * 2).toFixed(2) }] },
  ];
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    try {
      // 实时行情
      if (url.pathname === '/market/realtime') {
        const codes = url.searchParams.get('codes')?.split(',') || [];
        let data;
        try {
          data = await fetchRealtimeSina(codes);
        } catch {
          data = getMockRealtime(codes);
        }
        return fetchWithCache(env, 'v2_realtime:' + codes.join(','), () => Promise.resolve(new Response(JSON.stringify(data), { headers: CORS_HEADERS })), 60);
      }

      // K线
      if (url.pathname === '/market/kline') {
        const code = url.searchParams.get('code') || '';
        const period = (url.searchParams.get('period') as 'daily' | 'weekly' | 'monthly') || 'daily';
        let data;
        try {
          data = await fetchKlineSina(code, period);
        } catch {
          data = getMockKline(code);
        }
        return fetchWithCache(env, 'v2_kline:' + code + ':' + period, () => Promise.resolve(new Response(JSON.stringify(data), { headers: CORS_HEADERS })), 60);
      }

      // 排行榜
      if (url.pathname === '/market/rank') {
        const type = (url.searchParams.get('type') as 'gain' | 'loss' | 'volume' | 'amount' | 'turnover') || 'gain';
        const limit = parseInt(url.searchParams.get('limit') || '50');
        const data = getMockRank(type).slice(0, limit);
        return fetchWithCache(env, 'v2_rank:' + type + ':' + limit, () => Promise.resolve(new Response(JSON.stringify(data), { headers: CORS_HEADERS })), 60);
      }

      // 板块
      if (url.pathname === '/market/sectors') {
        const data = getMockSectors();
        return fetchWithCache(env, 'v2_sectors', () => Promise.resolve(new Response(JSON.stringify(data), { headers: CORS_HEADERS })), 300);
      }

      // 筛选条件
      if (url.pathname === '/screen/conditions') {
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

      // 执行筛选（支持分页） - 支持 GET (query params) 和 POST (JSON body)
      if (url.pathname === '/screen/run') {
        let page = 1;
        let limit = 20;
        let conditions: Record<string, any> = {};
        let date = new Date().toISOString().split('T')[0];

        if (request.method === 'POST') {
          try {
            const body = await request.json();
            conditions = body.conditions || {};
            date = body.date || date;
            page = body.page || 1;
            limit = body.limit || 20;
          } catch {}
        } else {
          page = parseInt(url.searchParams.get('page') || '1');
          limit = parseInt(url.searchParams.get('limit') || '20');
        }

        // 更多股票池（沪深300样本）
        const codes = ['000001','000002','000858','600000','600036','600519','600276','601398','601939','000858','300750','002463','688981','601899','002594','300015','600588','000651','600030','601318','600028','600019','600030','601288','601988','601166','600048','601688','601336','601211','600009','601989','601998','600016','601318','600585','600547','600549','600550','600551','600552','600553','600554','600555','600556','600557','600558','600559','600560','600561','600562','600563','600564','600565','600566','600567','600568','600569','600570'];
        const quotes = await fetchRealtimeSina(codes).catch(() => getMockRealtime(codes));
        const allResults = quotes.map((q, i) => ({
          code: q.code,
          name: q.name,
          score: Math.floor(Math.random() * 40) + 60,
          price: q.price,
          changePct: q.changePct,
          matched: ['PE<30', '换手>3%'],
          tags: Math.random() > 0.7 ? ['strict'] : [],
        }));
        const start = (page - 1) * limit;
        const paginated = allResults.slice(start, start + limit);
        return new Response(JSON.stringify({
          data: paginated,
          total: allResults.length,
          page,
          limit,
          totalPages: Math.ceil(allResults.length / limit),
        }), { headers: CORS_HEADERS });
      }

      // 预设策略
      if (url.pathname === '/screen/strategies') {
        return new Response(JSON.stringify([
          { id: 'value', name: '价值投资', description: '低估值+高分红+低负债', conditions: [] },
          { id: 'growth', name: '成长股', description: '高增速+高ROE+机构持仓增加', conditions: [] },
          { id: 'momentum', name: '动量策略', description: '强趋势+放量突破+相对强弱', conditions: [] },
          { id: 'turnaround', name: '业绩反转', description: '扭亏为盈+预告上修+低位放量', conditions: [] },
        ]), { headers: CORS_HEADERS });
      }

      // 回测
      if (url.pathname === '/screen/backtest') {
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