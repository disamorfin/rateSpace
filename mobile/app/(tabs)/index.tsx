import { ScrollView, Text, View, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { Brand } from '../../src/components/UI';
import { ProductCard } from '../../src/components/ProductCard';
import { CatalogStatus } from '../../src/components/CatalogStatus';
import { useCatalog } from '../../src/context/CatalogContext';
import { palette as c, ui } from '../../src/theme';

export default function Home() {
  const { products, getReview, reviews } = useCatalog();
  const wide = useWindowDimensions().width > 760;
  return <Screen><ScrollView contentContainerStyle={ui.page}>
    <View style={[ui.row, { marginBottom: 32 }]}><Brand /><Text style={styles.smallLabel}>ЛИЧНЫЙ КАТАЛОГ ВПЕЧАТЛЕНИЙ</Text></View>
    <View style={styles.hero}>
      <View style={styles.heroCircle} />
      <Text style={styles.heroLabel}>ТВОЯ КОЛЛЕКЦИЯ МНЕНИЙ</Text>
      <Text style={[styles.heroTitle, { fontSize: wide ? 46 : 34 }]}>Хорошее стоит{ '\n' }запомнить.</Text>
      <Text style={styles.heroText}>Находи продукты, делись впечатлениями{ '\n' }и собирай собственный рейтинг.</Text>
      <Pressable accessibilityRole="button" onPress={() => router.push('/search')} style={styles.heroButton}><Text style={{ color: c.dark, fontWeight: '700' }}>Открыть каталог</Text><Ionicons name="arrow-forward" size={18} color={c.dark} /></Pressable>
      <View style={styles.heroFooter}><Text style={styles.heroMeta}>{products.length} продуктов в каталоге</Text><Text style={styles.heroMeta}>{reviews.length} твоих оценок</Text></View>
    </View>
    <Pressable accessibilityRole="button" onPress={() => router.push('/search')} style={styles.search}><Ionicons name="search-outline" size={21} color={c.primary} /><Text style={ui.body}>Найти продукт по названию</Text><Ionicons name="arrow-forward" size={18} color={c.muted} /></Pressable>
    <View style={[ui.row, ui.section]}><View><Text style={ui.eyebrow}>ЕСТЬ ЧТО ПОПРОБОВАТЬ</Text><Text style={ui.heading}>Каталог продуктов</Text></View><Text style={ui.body}>{products.length} шт.</Text></View>
    <View style={{ flexDirection: wide ? 'row' : 'column', flexWrap: 'wrap', justifyContent: 'space-between' }}>{products.map(product => <View key={product.id} style={{ width: wide ? '49%' : '100%' }}><ProductCard product={product} review={getReview(product.id)} /></View>)}</View>
    <CatalogStatus />
  </ScrollView></Screen>;
}
const styles = StyleSheet.create({
  smallLabel: { color: c.muted, fontSize: 9, letterSpacing: 1.3, maxWidth: 120, textAlign: 'right', lineHeight: 15 },
  hero: { backgroundColor: c.dark, borderRadius: 26, padding: 28, overflow: 'hidden' },
  heroCircle: { position: 'absolute', width: 280, height: 280, borderRadius: 140, borderWidth: 40, borderColor: '#304F40', right: -140, top: -70 },
  heroLabel: { color: c.accent, fontSize: 10, fontWeight: '700', letterSpacing: 2, marginBottom: 24 },
  heroTitle: { color: '#F9FAF2', lineHeight: 49, letterSpacing: -1.4, fontWeight: '800' },
  heroText: { color: '#C2D0C8', fontSize: 14, lineHeight: 23, marginTop: 16, marginBottom: 24 },
  heroButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 18, backgroundColor: c.accent, padding: 15, borderRadius: 12, alignSelf: 'flex-start' },
  heroFooter: { borderTopWidth: 1, borderTopColor: '#4B6358', marginTop: 28, paddingTop: 18, flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  heroMeta: { color: '#C2D0C8', fontSize: 12 },
  search: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, padding: 18, borderRadius: 15, marginTop: 20 },
});
