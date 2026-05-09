require('dotenv').config();

const cors = require('cors');
const express = require('express');
const path = require('path');

const app = express();
const port = Number(process.env.PORT ?? 4000);
const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const requireKis = process.env.REQUIRE_KIS === 'true';
const requireProvider = process.env.REQUIRE_PROVIDER === 'true' || requireKis;

const kisConfig = {
  appKey: process.env.KIS_APP_KEY ?? '',
  appSecret: process.env.KIS_APP_SECRET ?? '',
  baseUrl: process.env.KIS_BASE_URL ?? 'https://openapi.koreainvestment.com:9443',
};

const kiwoomConfig = {
  appKey: process.env.KIWOOM_APP_KEY ?? '',
  secretKey: process.env.KIWOOM_SECRET_KEY ?? '',
  baseUrl: process.env.KIWOOM_BASE_URL ?? 'https://api.kiwoom.com',
};

const configuredProvider = process.env.DATA_PROVIDER;

const sectors = [
  {
    id: 'semiconductor',
    name: '반도체',
    stocks: [
      { code: '005930', name: '삼성전자', market: 'J' },
      { code: '000660', name: 'SK하이닉스', market: 'J' },
      { code: '042700', name: '한미반도체', market: 'J' },
      { code: '108320', name: 'LX세미콘', market: 'J' },
    ],
  },
  {
    id: 'battery',
    name: '2차전지',
    stocks: [
      { code: '373220', name: 'LG에너지솔루션', market: 'J' },
      { code: '051910', name: 'LG화학', market: 'J' },
      { code: '006400', name: '삼성SDI', market: 'J' },
      { code: '247540', name: '에코프로비엠', market: 'Q' },
    ],
  },
  {
    id: 'entertainment',
    name: '엔터/콘텐츠',
    stocks: [
      { code: '352820', name: '하이브', market: 'J' },
      { code: '041510', name: '에스엠', market: 'Q' },
      { code: '035900', name: 'JYP Ent.', market: 'Q' },
      { code: '122870', name: '와이지엔터', market: 'Q' },
    ],
  },
  {
    id: 'mobility',
    name: '자동차/부품',
    stocks: [
      { code: '005380', name: '현대차', market: 'J' },
      { code: '000270', name: '기아', market: 'J' },
      { code: '012330', name: '현대모비스', market: 'J' },
      { code: '161390', name: '한국타이어앤테크놀로지', market: 'J' },
    ],
  },
];

const baseByCode = {
  '005930': 78500,
  '000660': 184500,
  '042700': 62800,
  '108320': 70600,
  '373220': 412000,
  '051910': 382000,
  '006400': 385000,
  '247540': 82000,
  '352820': 195000,
  '041510': 89000,
  '035900': 112000,
  '122870': 66500,
  '005380': 251000,
  '000270': 119000,
  '012330': 238500,
  '161390': 43200,
};

let cachedToken = null;
let cachedKiwoomToken = null;
let pendingKiwoomTokenPromise = null;
let cachedSnapshot = null;
let kiwoomQueue = Promise.resolve();
let lastKiwoomRequestAt = 0;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin is not allowed by CORS: ${origin}`));
    },
  }),
);
app.use(express.json());

app.get('/', (_request, response) => {
  response.json({
    name: 'Sector Money Flow API',
    ok: true,
    endpoints: ['/health', '/privacy', '/api/provider/diagnostics', '/api/dashboard/sectors'],
  });
});

app.get('/privacy', (_request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'privacy.html'));
});

app.get('/health', (_request, response) => {
  const provider = resolveDataProvider();
  const hasCredentials = provider === 'kis' ? hasKisCredentials() : provider === 'kiwoom' ? hasKiwoomCredentials() : false;

  response.json({
    ok: !requireProvider || hasCredentials,
    source: provider,
    cached: Boolean(cachedSnapshot),
    requireProvider,
  });
});

app.get('/api/provider/diagnostics', async (_request, response) => {
  const provider = resolveDataProvider();
  const startedAt = Date.now();

  try {
    const diagnostics = await getProviderDiagnostics(provider);

    response.json({
      ok: true,
      provider,
      elapsedMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString(),
      ...diagnostics,
    });
  } catch (error) {
    response.status(500).json({
      ok: false,
      provider,
      elapsedMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString(),
      message: error instanceof Error ? error.message : 'Provider diagnostics failed',
    });
  }
});

app.get('/api/dashboard/sectors', async (_request, response) => {
  try {
    const snapshot = await getDashboardSnapshot();
    response.json(snapshot);
  } catch (error) {
    console.error(error);
    response.status(500).json({
      message: error instanceof Error ? error.message : 'Failed to fetch dashboard snapshot',
    });
  }
});

app.listen(port, () => {
  console.log(`Sector dashboard API listening on http://localhost:${port}`);
});

async function getDashboardSnapshot() {
  const provider = resolveDataProvider();

  if (requireProvider && provider === 'mock') {
    throw new Error('A real data provider is required in this environment.');
  }

  const now = Date.now();
  const cacheTtlMs = Number(process.env.PROVIDER_CACHE_TTL_MS ?? process.env.KIS_POLL_INTERVAL_MS ?? 15000);

  if (cachedSnapshot && now - cachedSnapshot.createdAt < cacheTtlMs) {
    return cachedSnapshot.payload;
  }

  const payload =
    provider === 'kiwoom'
      ? await fetchKiwoomDashboardSnapshot()
      : provider === 'kis'
        ? await fetchKisDashboardSnapshot()
        : await fetchMockDashboardSnapshot();

  cachedSnapshot = {
    createdAt: now,
    payload,
  };

  return payload;
}

function hasKisCredentials() {
  return Boolean(kisConfig.appKey && kisConfig.appSecret);
}

function hasKiwoomCredentials() {
  return Boolean(kiwoomConfig.appKey && kiwoomConfig.secretKey);
}

function resolveDataProvider() {
  if (configuredProvider === 'kiwoom') {
    return hasKiwoomCredentials() ? 'kiwoom' : 'mock';
  }

  if (configuredProvider === 'kis') {
    return hasKisCredentials() ? 'kis' : 'mock';
  }

  if (hasKiwoomCredentials()) {
    return 'kiwoom';
  }

  if (hasKisCredentials()) {
    return 'kis';
  }

  return 'mock';
}

async function getProviderDiagnostics(provider) {
  if (provider === 'mock') {
    return {
      credentials: false,
      token: 'skipped',
      sampleIndex: null,
      sampleStock: null,
    };
  }

  if (provider === 'kiwoom') {
    const token = await issueKiwoomAccessToken();
    const [sampleIndex, sampleStock] = await Promise.all([
      fetchKiwoomMarketIndex('KOSPI', '0', '001'),
      fetchKiwoomStockQuote({
        code: '005930',
        name: '삼성전자',
        market: 'J',
        sectorId: 'diagnostics',
      }),
    ]);

    return {
      credentials: true,
      token: token ? 'ok' : 'missing',
      sampleIndex,
      sampleStock,
    };
  }

  const token = await issueAccessToken();
  const [sampleIndex, sampleStock] = await Promise.all([
    fetchMarketIndex('KOSPI', '0001'),
    fetchStockQuote({
      code: '005930',
      name: '삼성전자',
      market: 'J',
      sectorId: 'diagnostics',
    }),
  ]);

  return {
    credentials: true,
    token: token ? 'ok' : 'missing',
    sampleIndex,
    sampleStock,
  };
}

async function fetchKisDashboardSnapshot() {
  const stocks = sectors.flatMap((sector) =>
    sector.stocks.map((stock) => ({
      ...stock,
      sectorId: sector.id,
    })),
  );

  const [quotes, indexes] = await Promise.all([
    mapWithConcurrency(stocks, 4, fetchStockQuote),
    fetchMarketIndexes(),
  ]);

  return {
    sectors: buildSectorRanks(quotes),
    indexes,
    source: 'kis',
    refreshedAt: new Date().toISOString(),
  };
}

async function fetchKiwoomDashboardSnapshot() {
  const stocks = sectors.flatMap((sector) =>
    sector.stocks.map((stock) => ({
      ...stock,
      sectorId: sector.id,
    })),
  );

  const [quotes, indexes] = await Promise.all([
    mapWithConcurrency(stocks, 2, fetchKiwoomStockQuote),
    fetchKiwoomMarketIndexes(),
  ]);

  return {
    sectors: buildSectorRanks(quotes),
    indexes,
    source: 'kiwoom',
    refreshedAt: new Date().toISOString(),
  };
}

async function fetchMockDashboardSnapshot() {
  const now = Date.now();
  const quotes = sectors.flatMap((sector, sectorIndex) =>
    sector.stocks.map((stock, stockIndex) => {
      const pulse = Math.sin(now / 180000 + sectorIndex * 0.9 + stockIndex * 0.45);
      const tradingValue = Math.round(
        (320_000_000_000 + Math.abs(pulse) * 950_000_000_000) / (stockIndex + 1),
      );
      const changeRate = Number((pulse * 4.5).toFixed(2));
      const price = Math.round((baseByCode[stock.code] ?? 50000) * (1 + changeRate / 100));

      return {
        ...stock,
        sectorId: sector.id,
        price,
        change: Math.round(price * (changeRate / 100)),
        changeRate,
        tradingValue,
      };
    }),
  );
  const wave = Math.sin(now / 240000);

  return {
    sectors: buildSectorRanks(quotes),
    indexes: [
      {
        name: 'KOSPI',
        value: Number((2790 + wave * 18).toFixed(2)),
        change: Number((wave * 11.2).toFixed(2)),
        changeRate: Number((wave * 0.64).toFixed(2)),
      },
      {
        name: 'KOSDAQ',
        value: Number((875 + wave * 9).toFixed(2)),
        change: Number((wave * 6.8).toFixed(2)),
        changeRate: Number((wave * 0.78).toFixed(2)),
      },
    ],
    source: 'mock',
    refreshedAt: new Date().toISOString(),
  };
}

async function issueAccessToken(force = false) {
  const now = Date.now();

  if (!force && cachedToken && cachedToken.expiresAt - now > 60_000) {
    return cachedToken.value;
  }

  const token = await kisFetch('/oauth2/tokenP', {
    method: 'POST',
    body: JSON.stringify({
      grant_type: 'client_credentials',
      appkey: kisConfig.appKey,
      appsecret: kisConfig.appSecret,
    }),
  });

  const expiresAt = token.access_token_token_expired
    ? new Date(token.access_token_token_expired).getTime()
    : now + (token.expires_in ?? 60 * 60 * 24) * 1000;

  cachedToken = {
    value: token.access_token,
    expiresAt,
  };

  return token.access_token;
}

async function issueKiwoomAccessToken(force = false) {
  const now = Date.now();

  if (!force && cachedKiwoomToken && cachedKiwoomToken.expiresAt - now > 60_000) {
    return cachedKiwoomToken.value;
  }

  if (!force && pendingKiwoomTokenPromise) {
    return pendingKiwoomTokenPromise;
  }

  pendingKiwoomTokenPromise = kiwoomFetch('/oauth2/token', {
    method: 'POST',
    headers: {
      'api-id': 'au10001',
    },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      appkey: kiwoomConfig.appKey,
      secretkey: kiwoomConfig.secretKey,
    }),
  })
    .then((token) => {
      cachedKiwoomToken = {
        value: token.token,
        expiresAt: parseKiwoomExpiry(token.expires_dt) ?? now + 24 * 60 * 60 * 1000,
      };

      return token.token;
    })
    .finally(() => {
      pendingKiwoomTokenPromise = null;
    });

  return pendingKiwoomTokenPromise;
}

async function fetchStockQuote(input) {
  const data = await authorizedGet(
    '/uapi/domestic-stock/v1/quotations/inquire-price',
    'FHKST01010100',
    {
      FID_COND_MRKT_DIV_CODE: input.market,
      FID_INPUT_ISCD: input.code,
    },
  );

  const output = data.output ?? {};

  return {
    code: input.code,
    name: input.name,
    market: input.market,
    sectorId: input.sectorId,
    price: parseNumber(output.stck_prpr),
    change: parseNumber(output.prdy_vrss),
    changeRate: parseNumber(output.prdy_ctrt),
    tradingValue: parseNumber(output.acml_tr_pbmn),
  };
}

async function fetchKiwoomStockQuote(input) {
  const data = await kiwoomPost('/api/dostk/stkinfo', 'ka10003', {
    stk_cd: input.code,
  });
  const latest = Array.isArray(data.cntr_infr) ? data.cntr_infr[0] ?? {} : {};

  return {
    code: input.code,
    name: input.name,
    market: input.market,
    sectorId: input.sectorId,
    price: parseAbsNumber(latest.cur_prc),
    change: parseNumber(latest.pred_pre),
    changeRate: parseNumber(latest.pre_rt),
    tradingValue: parseAbsNumber(latest.acc_trde_prica),
  };
}

async function fetchMarketIndexes() {
  const [kospi, kosdaq] = await Promise.all([
    fetchMarketIndex('KOSPI', '0001'),
    fetchMarketIndex('KOSDAQ', '1001'),
  ]);

  return [kospi, kosdaq];
}

async function fetchKiwoomMarketIndexes() {
  const [kospi, kosdaq] = await Promise.all([
    fetchKiwoomMarketIndex('KOSPI', '0', '001'),
    fetchKiwoomMarketIndex('KOSDAQ', '1', '101'),
  ]);

  return [kospi, kosdaq];
}

async function fetchMarketIndex(name, code) {
  const data = await authorizedGet(
    '/uapi/domestic-stock/v1/quotations/inquire-index-price',
    'FHPUP02100000',
    {
      FID_COND_MRKT_DIV_CODE: 'U',
      FID_INPUT_ISCD: code,
    },
  );

  const output = data.output ?? {};

  return {
    name,
    value: parseNumber(output.bstp_nmix_prpr),
    change: parseNumber(output.bstp_nmix_prdy_vrss),
    changeRate: parseNumber(output.prdy_ctrt),
  };
}

async function fetchKiwoomMarketIndex(name, marketType, indexCode) {
  const data = await kiwoomPost('/api/dostk/sect', 'ka20001', {
    mrkt_tp: marketType,
    inds_cd: indexCode,
  });

  return {
    name,
    value: parseAbsNumber(data.cur_prc),
    change: parseNumber(data.pred_pre),
    changeRate: parseNumber(data.flu_rt),
  };
}

async function authorizedGet(path, trId, params) {
  const token = await issueAccessToken();
  const search = new URLSearchParams(params).toString();

  return kisFetch(`${path}?${search}`, {
    method: 'GET',
    headers: {
      authorization: `Bearer ${token}`,
      appkey: kisConfig.appKey,
      appsecret: kisConfig.appSecret,
      tr_id: trId,
      custtype: 'P',
    },
  });
}

async function kiwoomPost(path, apiId, body) {
  const token = await issueKiwoomAccessToken();

  try {
    return await kiwoomFetch(path, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'api-id': apiId,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    if (error.message.includes('1700') || error.message.includes('요청 개수')) {
      await delay(Number(process.env.KIWOOM_RATE_LIMIT_RETRY_MS ?? 1200));

      return kiwoomFetch(path, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`,
          'api-id': apiId,
        },
        body: JSON.stringify(body),
      });
    }

    if (!error.message.includes('Token')) {
      throw error;
    }

    cachedKiwoomToken = null;
    const refreshedToken = await issueKiwoomAccessToken(true);

    return kiwoomFetch(path, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${refreshedToken}`,
        'api-id': apiId,
      },
      body: JSON.stringify(body),
    });
  }
}

async function kisFetch(path, init = {}) {
  const response = await fetch(`${kisConfig.baseUrl}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...(init.headers ?? {}),
    },
  });
  const body = await response.json();

  if (!response.ok || body.rt_cd === '1') {
    throw new Error(body.msg1 ?? `KIS API request failed: ${response.status}`);
  }

  return body;
}

async function kiwoomFetch(path, init = {}) {
  return scheduleKiwoomRequest(async () => {
    const response = await fetch(`${kiwoomConfig.baseUrl}${path}`, {
      ...init,
      headers: {
        'content-type': 'application/json;charset=UTF-8',
        ...(init.headers ?? {}),
      },
    });
    const body = await response.json();

    if (!response.ok || Number(body.return_code ?? 0) !== 0) {
      throw new Error(body.return_msg ?? `Kiwoom API request failed: ${response.status}`);
    }

    return body;
  });
}

async function scheduleKiwoomRequest(task) {
  const run = kiwoomQueue.then(async () => {
    const intervalMs = Number(process.env.KIWOOM_REQUEST_INTERVAL_MS ?? 180);
    const waitMs = Math.max(0, lastKiwoomRequestAt + intervalMs - Date.now());

    if (waitMs > 0) {
      await delay(waitMs);
    }

    lastKiwoomRequestAt = Date.now();
    return task();
  });

  kiwoomQueue = run.catch(() => undefined);
  return run;
}

function buildSectorRanks(quotes) {
  return sectors
    .map((sector) => {
      const sectorQuotes = quotes.filter((quote) => quote.sectorId === sector.id);
      const totalTradingValue = sectorQuotes.reduce((sum, quote) => sum + quote.tradingValue, 0);
      const weightedChangeRate =
        totalTradingValue === 0
          ? 0
          : sectorQuotes.reduce(
              (sum, quote) => sum + quote.changeRate * (quote.tradingValue / totalTradingValue),
              0,
            );

      return {
        id: sector.id,
        name: sector.name,
        totalTradingValue,
        weightedChangeRate,
        topStocks: [...sectorQuotes]
          .sort((first, second) => second.tradingValue - first.tradingValue)
          .slice(0, 4),
      };
    })
    .sort((first, second) => second.totalTradingValue - first.totalTradingValue);
}

async function mapWithConcurrency(items, limit, worker) {
  const results = [];
  let cursor = 0;

  async function runNext() {
    const current = cursor;
    cursor += 1;

    if (current >= items.length) {
      return;
    }

    results[current] = await worker(items[current]);
    await runNext();
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, runNext));
  return results;
}

function parseNumber(value) {
  return Number(String(value ?? '0').replace(/,/g, '')) || 0;
}

function parseAbsNumber(value) {
  return Math.abs(parseNumber(value));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseKiwoomExpiry(value) {
  const match = String(value ?? '').match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);

  if (!match) {
    return null;
  }

  const [, year, month, day, hour, minute, second] = match;
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  ).getTime();
}
