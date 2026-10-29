import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { Button, Field } from '../../src/components/UI';
import { useCatalog } from '../../src/context/CatalogContext';
import { Category } from '../../src/types';
import { CatalogStatus } from '../../src/components/CatalogStatus';
import { palette as c, ui } from '../../src/theme';

export default function Add() {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<Category>('Другое');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { addProduct, products, categories, isLoading } = useCatalog();
  useEffect(() => { if (categories.length && !categories.includes(category)) setCategory(categories[0]); }, [categories, category]);
  async function submit() {
    if (saving) return;
    if (!name.trim() || !brand.trim()) return setError('Укажи название продукта и бренд.');
    if (products.some(p => p.name.trim().toLowerCase() === name.trim().toLowerCase() && p.brand.trim().toLowerCase() === brand.trim().toLowerCase())) return setError('Этот продукт уже есть в каталоге. Найди его через поиск.');
    setSaving(true); setError('');
    try {
      const product = await addProduct(name, brand, category);
      setName(''); setBrand(''); setCategory('Другое');
      router.push({ pathname: '/product/[id]', params: { id: product.id } });
    } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось создать продукт.'); }
    finally { setSaving(false); }
  }
  return <Screen><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={ui.page} keyboardShouldPersistTaps="handled"><View style={ui.narrow}>
    <Text style={ui.eyebrow}>ПОПОЛНИ КОЛЛЕКЦИЮ</Text><Text style={ui.title}>Новое открытие</Text><Text style={ui.subtitle}>Не нашёл продукт? Создай карточку и оставь первое впечатление.</Text>
    <CatalogStatus />
    <View style={ui.panel}>
      <View style={[ui.row, { justifyContent: 'flex-start', marginBottom: 26 }]}><Ionicons name="layers-outline" size={22} color={c.primary} /><Text style={ui.heading}>О продукте</Text></View>
      <Field label="Название продукта" placeholder="Например, молочный шоколад" value={name} onChangeText={setName} maxLength={200} />
      <Field label="Бренд" placeholder="Название производителя" value={brand} onChangeText={setBrand} maxLength={150} />
      <Text style={ui.label}>Категория</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 26 }}>{categories.map(item => <Pressable accessibilityRole="button" accessibilityState={{ selected: category === item }} key={item} onPress={() => setCategory(item)} style={[ui.chip, category === item && ui.chipSelected]}><Text style={[ui.chipText, category === item && { color: 'white' }]}>{item}</Text></Pressable>)}</View>
      {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
      <Button title="Создать карточку" loading={saving} disabled={isLoading || !categories.length} onPress={submit} />
    </View>
    <View style={{ flexDirection: 'row', gap: 10, padding: 18 }}><Ionicons name="information-circle-outline" size={19} color={c.muted} /><Text style={[ui.body, { flex: 1 }]}>Карточка сохранится в общем каталоге. Укажи существующий бренд; администратор также может создать новый.</Text></View>
  </View></ScrollView></KeyboardAvoidingView></Screen>;
}
