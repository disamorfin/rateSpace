import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Expo Go's current manifest contains Metro's address, including a new tunnel.
// Share it with the API proxy instead of keeping a temporary URL in .env.
const hostUri = __DEV__ ? Constants.expoConfig?.hostUri : undefined;
function developmentApiUrl(host: string): string {
  const normalized = host.replace(/^exps?:\/\//, 'https://');
  const url = new URL(/^https?:\/\//.test(normalized) ? normalized : `http://${normalized}`);
  if (url.hostname.endsWith('.exp.direct') || url.hostname.endsWith('.trycloudflare.com')) url.protocol = 'https:';
  return `${url.origin}/api`;
}
export const API_URL = (
  Platform.OS === 'web'
    ? '/api'
    : hostUri ? developmentApiUrl(hostUri) : process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');
