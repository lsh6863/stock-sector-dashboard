import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const kisConfig = {
  appKey: process.env.EXPO_PUBLIC_KIS_APP_KEY ?? '',
  appSecret: process.env.EXPO_PUBLIC_KIS_APP_SECRET ?? '',
  baseUrl:
    process.env.EXPO_PUBLIC_KIS_BASE_URL ??
    String(extra.kisBaseUrl ?? 'https://openapi.koreainvestment.com:9443'),
  pollIntervalMs: Number(process.env.EXPO_PUBLIC_POLL_INTERVAL_MS ?? extra.pollIntervalMs ?? 15000),
};

export const hasKisCredentials = Boolean(kisConfig.appKey && kisConfig.appSecret);
