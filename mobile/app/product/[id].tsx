import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { Button, EmptyState } from '../../src/components/UI';
import { ProductArtwork } from '../../src/components/ProductArtwork';
import { AdminProductEditor } from '../../src/components/AdminProductEditor';
import { CatalogStatus } from '../../src/components/CatalogStatus';
import { useCatalog } from '../../src/context/CatalogContext';
import { palette as c, ui } from '../../src/theme';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, getReview, saveReview, isLoading, error: catalogError } = useCatalog();
  const product = products.find(p => p.id === id);
  const existing = getReview(id ?? '');
  const [score, setScore] = useState<number | null>(existing?.score ?? null);
  const [review, setReview] = useState(existing?.text ?? '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { setScore(existing?.score ?? null); setReview(existing?.text ?? ''); }, [id, existing?.score, existing?.text]);
  useEffect(() => { setMessage(''); setError(''); }, [id]);
  async function submit() {
    if (score === null || !product) return setError('Выбери оценку от 1 до 10.');
    setSaving(true); setError(''); setMessage('');
    try { await saveReview(product.id, score, review); setMessage('Оценка сохранена.'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Не удалось сохранить оценку.'); }
    finally { setSaving(false); }
  }
  function goBack() { if (router.canGoBack()) router.back(); else router.replace('/(tabs)'); }
  if (!product && (isLoading || catalogError)) return <Screen><View style={ui.page}><CatalogStatus /></View></Screen>;
  if (!product) return <Screen><View style={ui.page}><EmptyState icon="cube-outline" title="Продукт не найден" description="Возможно, карточка больше недоступна. Вернись в каталог и выбери другой продукт." /><View style={{ marginTop: 20 }}><Button title="В каталог" onPress={() => router.replace('/search')} /></View></View></Screen>;
  return <Screen><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.page}><View style={ui.narrow}>
    <Pressable accessibilityRole="button" onPress={goBack} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24, alignSelf: 'flex-start', paddingVertical: 8 }}><Ionicons name="arrow-back" size={19} color={c.primary} /><Text style={ui.link}>Назад к открытиям</Text></Pressable>
    <ProductArtwork category={product.category} imageUrl={product.imageUrl} large />
    <View style={{ marginTop: 26 }}><Text style={ui.eyebrow}>{product.category.toUpperCase()}</Text><Text style={ui.title}>{product.name}</Text><Text style={[ui.body, { marginTop: 8 }]}>{product.brand}</Text><Text style={ui.subtitle}>{product.description || 'Продукт, добавленный в твою коллекцию.'}</Text></View>
    <AdminProductEditor product={product} />
    <View style={ui.panel}>
      <View style={[ui.row, { marginBottom: 9 }]}><Text style={ui.heading}>Твоё впечатление</Text><Ionicons name="create-outline" size={22} color={c.primary} /></View>
      <Text style={[ui.body, { marginBottom: 22 }]}>Одна оценка — от 1 до 10. Только твоё мнение.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>{Array.from({ length: 10 }, (_, i) => i + 1).map(n => <Pressable key={n} accessibilityRole="button" accessibilityLabel={`Оценка ${n} из 10`} accessibilityState={{ selected: score === n }} onPress={() => { setScore(n); setError(''); setMessage(''); }} style={{ width: '17%', flexGrow: 1, height: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: score === n ? c.primary : c.bg, borderRadius: 10, borderWidth: 1, borderColor: score === n ? c.primary : c.border }}><Text style={{ color: score === n ? 'white' : c.text, fontWeight: '700' }}>{n}</Text></Pressable>)}</View>
      <Text style={[ui.body, { marginBottom: 24 }]}>{score === null ? 'Пока без оценки' : `Твоя оценка: ${score} / 10`}</Text>
      <Text style={ui.label}>Отзыв <Text style={{ color: c.muted, fontWeight: '400' }}> / необязательно</Text></Text>
      <TextInput accessibilityLabel="Отзыв" multiline textAlignVertical="top" style={[ui.input, { minHeight: 130, marginBottom: 22 }]} value={review} onChangeText={text => { setReview(text); setMessage(''); }} placeholder="Что понравилось? Что стоит знать другим?" placeholderTextColor={c.muted} />
      {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
      <Button title={existing ? 'Обновить оценку' : 'Сохранить оценку'} onPress={submit} loading={saving} disabled={isLoading || !!catalogError} />
      {!!message && <Text accessibilityLiveRegion="polite" style={{ color: c.primary, lineHeight: 20, marginTop: 14 }}>{message}</Text>}
    </View>
  </View></ScrollView></KeyboardAvoidingView></Screen>;
}
