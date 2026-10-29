import { ActivityIndicator, Text, View } from 'react-native';
import { useCatalog } from '../context/CatalogContext';
import { Button } from './UI';
import { palette as c, ui } from '../theme';

export function CatalogStatus() {
  const { isLoading, error, refresh } = useCatalog();
  if (isLoading) return <View style={{ padding: 28, gap: 12, alignItems: 'center' }}><ActivityIndicator color={c.primary} /><Text style={ui.body}>Загружаем каталог…</Text></View>;
  if (error) return <View style={{ gap: 12, marginBottom: 20 }}><Text accessibilityRole="alert" style={ui.error}>{error}</Text><Button title="Повторить загрузку" secondary onPress={() => void refresh()} /></View>;
  return null;
}
