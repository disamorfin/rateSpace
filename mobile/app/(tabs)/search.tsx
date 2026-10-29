import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { Button, EmptyState } from '../../src/components/UI';
import { ProductCard } from '../../src/components/ProductCard';
import { CatalogStatus } from '../../src/components/CatalogStatus';
import { useCatalog } from '../../src/context/CatalogContext';
import { palette as c, ui } from '../../src/theme';

export default function Search() {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const { products, categoryRecords, getReview, isLoading, error, refresh } = useCatalog();
  const filtered = useMemo(() => products.filter(p => (categoryId === null || p.categoryId === categoryId) && p.name.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru'))), [products, query, categoryId]);
  return <Screen><View style={[ui.page, { flex: 1 }]}>
    <Text style={ui.eyebrow}>НАЙДИ СЛЕДУЮЩЕЕ ОТКРЫТИЕ</Text><Text style={ui.title}>Поиск продуктов</Text>
    <Text style={ui.subtitle}>Введи название — всё остальное мы найдём.</Text>
    <View style={[ui.input, { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 }]}>
      <Ionicons name="search-outline" size={21} color={c.primary} />
      <TextInput accessibilityLabel="Название продукта" placeholder="Название продукта" placeholderTextColor={c.muted} value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" style={{ flex: 1, fontSize: 16, color: c.text, paddingVertical: 2 }} />
      {!!query && <Pressable accessibilityRole="button" accessibilityLabel="Очистить поиск" hitSlop={10} onPress={() => setQuery('')}><Ionicons name="close-circle" size={21} color={c.muted} /></Pressable>}
    </View>
    <View style={{ marginBottom: 18 }}>
      <Text style={[ui.label, { marginBottom: 8 }]}>Категория</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {[{ id: null, name: 'Все категории' }, ...categoryRecords].map(category => <Pressable key={category.id ?? 'all'}
          accessibilityRole="button" accessibilityState={{ selected: categoryId === category.id }}
          onPress={() => setCategoryId(category.id)} style={{ paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, backgroundColor: categoryId === category.id ? c.primary : c.primarySoft }}>
          <Text style={{ color: categoryId === category.id ? 'white' : c.primary }}>{category.name}</Text>
        </Pressable>)}
      </ScrollView>
    </View>
    <View style={[ui.row, { marginBottom: 16 }]}><Text style={ui.heading}>{query.trim() || categoryId !== null ? 'Результаты поиска' : 'Все продукты'}</Text><Text style={ui.body}>{filtered.length}</Text></View>
    <CatalogStatus />
    <FlatList data={filtered} keyExtractor={item => item.id} renderItem={({ item }) => <ProductCard product={item} review={getReview(item.id)} />} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }} refreshing={isLoading} onRefresh={() => void refresh()}
      ListEmptyComponent={!isLoading && !error ? <View style={{ gap: 16 }}><EmptyState icon="search-outline" title="Пока ничего не найдено" description="Попробуй другое название или добавь продукт в каталог самостоятельно." /><Button title="Добавить продукт" secondary onPress={() => router.push('/add')} /></View> : null} />
  </View></Screen>;
}
