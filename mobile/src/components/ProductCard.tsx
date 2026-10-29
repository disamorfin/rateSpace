import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Product, Review } from '../types';
import { palette as c } from '../theme';
import { ProductArtwork } from './ProductArtwork';

export function ProductCard({ product, review, onPress }: { product: Product; review?: Review; onPress?: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={product.name} onPress={onPress ?? (() => router.push({ pathname: '/product/[id]', params: { id: product.id } }))}
    style={({ pressed }) => [styles.card, pressed && { backgroundColor: '#F1F5EE' }]}>
    <ProductArtwork category={product.category} imageUrl={product.imageUrl} />
    <View style={{ flex: 1, gap: 6 }}>
      <Text style={styles.category}>{product.category}</Text>
      <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
      <Text style={styles.brand} numberOfLines={1}>{product.brand}</Text>
    </View>
    <View style={{ alignItems: 'flex-end', gap: 12 }}>
      {review ? <View style={styles.score}><Text style={styles.scoreText}>{review.score}<Text style={{ fontSize: 10, fontWeight: '400' }}> / 10</Text></Text></View> : <Ionicons name="add-outline" size={22} color={c.muted} />}
      <Ionicons name="arrow-forward" size={15} color={c.muted} />
    </View>
  </Pressable>;
}
const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 15, padding: 16, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, borderRadius: 20, marginBottom: 12 },
  category: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: c.primary, fontWeight: '600' },
  name: { fontSize: 16, lineHeight: 21, fontWeight: '700', color: c.text },
  brand: { color: c.muted, fontSize: 12 },
  score: { backgroundColor: c.primarySoft, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8 },
  scoreText: { color: c.primary, fontSize: 17, fontWeight: '800' },
});
