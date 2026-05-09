import { kisConfig } from '../config/kis';
import { MarketIndex, StockQuote } from '../types/market';

type KisToken = {
  access_token: string;
  token_type: string;
  expires_in?: number;
  access_token_token_expired?: string;
};

type RawQuoteOutput = {
  stck_prpr?: string;
  prdy_vrss?: string;
  prdy_ctrt?: string;
  acml_tr_pbmn?: string;
};

type RawIndexOutput = {
  bstp_nmix_prpr?: string;
  bstp_nmix_prdy_vrss?: string;
  prdy_ctrt?: string;
};

type KisResponse<T> = {
  rt_cd?: string;
  msg1?: string;
  output?: T;
};

let cachedToken: { value: string; expiresAt: number } | null = null;

const parseNumber = (value?: string) => Number(String(value ?? '0').replace(/,/g, '')) || 0;

async function kisFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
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

  return body as T;
}

export async function issueAccessToken(force = false): Promise<string> {
  const now = Date.now();
  if (!force && cachedToken && cachedToken.expiresAt - now > 60_000) {
    return cachedToken.value;
  }

  const token = await kisFetch<KisToken>('/oauth2/tokenP', {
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

async function authorizedGet<T>(
  path: string,
  trId: string,
  params: Record<string, string>,
): Promise<T> {
  const token = await issueAccessToken();
  const search = new URLSearchParams(params).toString();

  return kisFetch<T>(`${path}?${search}`, {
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

export async function fetchStockQuote(input: {
  code: string;
  name: string;
  market: 'J' | 'Q';
  sectorId: string;
}): Promise<StockQuote> {
  const data = await authorizedGet<KisResponse<RawQuoteOutput>>(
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

export async function fetchMarketIndexes(): Promise<MarketIndex[]> {
  const [kospi, kosdaq] = await Promise.all([
    fetchMarketIndex('KOSPI', '0001'),
    fetchMarketIndex('KOSDAQ', '1001'),
  ]);

  return [kospi, kosdaq];
}

async function fetchMarketIndex(name: MarketIndex['name'], code: string): Promise<MarketIndex> {
  const data = await authorizedGet<KisResponse<RawIndexOutput>>(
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
