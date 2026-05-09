import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const appConfig = {
  apiBaseUrl:
    process.env.EXPO_PUBLIC_API_BASE_URL ?? String(extra.apiBaseUrl ?? 'http://localhost:4000'),
  pollIntervalMs: Number(process.env.EXPO_PUBLIC_POLL_INTERVAL_MS ?? extra.pollIntervalMs ?? 15000),
};
