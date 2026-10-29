import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category } from '../types';

const appearances: Record<Category, { background: string; ink: string; icon: React.ComponentProps<typeof Ionicons>['name'] }> = {
  'Табаки': { background: '#E8E6F1', ink: '#6B6388', icon: 'leaf-outline' },
  'Энергетики': { background: '#E8EDCF', ink: '#64703B', icon: 'water-outline' },
  'Сладости': { background: '#F2E2D5', ink: '#9B6C4E', icon: 'cube-outline' },
  'Другое': { background: '#DBE8E6', ink: '#4E7771', icon: 'shapes-outline' },
};
export function ProductArtwork({ category, large = false, imageUrl }: { category: Category; large?: boolean; imageUrl?: string | null }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [imageUrl]);
  const a = appearances[category] ?? appearances['Другое'];
  if (imageUrl && !failed) return <View style={[styles.art, { backgroundColor: 'white', width: large ? '100%' : 74, height: large ? 260 : 82 }]}><Image accessibilityLabel={`Фото продукта: ${category}`} source={{ uri: imageUrl }} resizeMode="contain" onError={() => setFailed(true)} style={{ width: '100%', height: '100%' }} /></View>;
  return <View accessibilityLabel={category} style={[styles.art, { backgroundColor: a.background, width: large ? '100%' : 74, height: large ? 210 : 82 }]}>
    <View style={[styles.circle, { width: large ? 140 : 54, height: large ? 140 : 54, borderColor: a.ink }]} />
    <Ionicons name={a.icon} size={large ? 58 : 29} color={a.ink} />
    {large && <Text style={[styles.caption, { color: a.ink }]}>{category.toUpperCase()}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  art: { borderRadius: 15, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  circle: { position: 'absolute', borderWidth: 1, borderRadius: 100, opacity: 0.2, transform: [{ rotate: '-20deg' }, { scaleX: 1.2 }] },
  caption: { position: 'absolute', bottom: 22, fontSize: 10, fontWeight: '700', letterSpacing: 3 },
});
