import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../src/components/Screen';
import { Button, EmptyState } from '../src/components/UI';
import { ProductArtwork } from '../src/components/ProductArtwork';
import { CatalogStatus } from '../src/components/CatalogStatus';
import { useCatalog } from '../src/context/CatalogContext';
import { useAuth } from '../src/hooks/useAuth';
import { palette as c, ui } from '../src/theme';

export default function MyReviews() {
  const { user, isLoading: authLoading } = useAuth();
  const { products, reviews, categoryRecords, isLoading, error, refresh } = useCatalog();
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const entries = useMemo(() => {
    const byId = new Map(products.map(product => [product.id, product]));
    return reviews.flatMap(review => {
      const product = byId.get(review.productId);
      return product && (categoryId === null || product.categoryId === categoryId) ? [{ product, review }] : [];
    }).sort((a, b) => Date.parse(b.review.updatedAt) - Date.parse(a.review.updatedAt) || b.review.id - a.review.id);
  }, [products, reviews, categoryId]);
  if (!authLoading && !user) return <Redirect href="/login" />;
  return <Screen><FlatList
    style={{ flex: 1 }} contentContainerStyle={[ui.page, { maxWidth: 760 }]}
    data={entries} keyExtractor={entry => String(entry.review.id)}
    refreshing={isLoading} onRefresh={() => void refresh()}
    ListHeaderComponent={<View>
      <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace('/profile')}
        style={{ flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 12, alignSelf: 'flex-start', marginBottom: 16 }}>
        <Ionicons name="arrow-back" size={20} color={c.primary} /><Text style={ui.link}>В профиль</Text>
      </Pressable>
      <Text style={ui.eyebrow}>ТВОЯ КОЛЛЕКЦИЯ ВПЕЧАТЛЕНИЙ</Text>
      <Text style={ui.title}>Мои оценки</Text>
      <Text style={ui.subtitle}>Всё, что ты оценил, и отзывы, которые оставил. Последние изменения — в начале ленты.</Text>
      <Text style={ui.label}>Категория</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 20 }}>
        {[{ id: null, name: 'Все категории' }, ...categoryRecords].map(category => <Pressable key={category.id ?? 'all'}
          accessibilityRole="button" accessibilityState={{ selected: categoryId === category.id }} onPress={() => setCategoryId(category.id)}
          style={[ui.chip, categoryId === category.id && ui.chipSelected]}>
          <Text style={[ui.chipText, categoryId === category.id && { color: 'white' }]}>{category.name}</Text>
        </Pressable>)}
      </ScrollView>
      <Text style={[ui.body, { marginBottom: 16 }]}>Показано оценок: {entries.length}</Text>
      <CatalogStatus />
    </View>}
    renderItem={({ item: { product, review } }) => <View style={[ui.panel, { marginBottom: 16, gap: 18 }]}>
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <ProductArtwork category={product.category} imageUrl={product.imageUrl} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[ui.body, { color: c.primary }]}>{product.category}</Text>
          <Text style={ui.heading}>{product.name}</Text>
          <Text style={ui.body}>{product.brand}</Text>
        </View>
      </View>
      <View style={[ui.row, { flexWrap: 'wrap' }]}>
        <Text style={{ color: c.primary, fontSize: 24, fontWeight: '800' }}>{review.score}<Text style={ui.body}> / 10</Text></Text>
        <Text style={ui.body}>Обновлено {new Date(review.updatedAt).toLocaleDateString('ru-RU')}</Text>
      </View>
      <View style={{ borderTopWidth: 1, borderTopColor: c.border, paddingTop: 16, gap: 8 }}>
        <Text style={ui.label}>Мой отзыв</Text>
        <Text selectable style={[ui.body, { color: review.text ? c.text : c.muted }]}>{review.text || 'Ты пока не оставил текстовый отзыв.'}</Text>
      </View>
      <Button title="Открыть продукт и изменить оценку" secondary onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })} />
    </View>}
    ListEmptyComponent={!isLoading && !error && !authLoading ? <View style={{ gap: 16 }}>
      <EmptyState icon="bookmark-outline" title={categoryId === null ? 'Здесь появятся твои оценки' : 'В этой категории пока нет оценок'}
        description="Оцени продукт в каталоге — он появится здесь вместе с твоим отзывом." />
      {categoryId !== null && <Button title="Показать все категории" secondary onPress={() => setCategoryId(null)} />}
      <Button title="Найти продукт" onPress={() => router.push('/search')} />
    </View> : null}
  /></Screen>;
}
