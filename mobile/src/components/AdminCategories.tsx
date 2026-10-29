import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useCatalog } from '../context/CatalogContext';
import { CategoryRecord } from '../services/api';
import { Button, Field } from './UI';
import { palette as c, ui } from '../theme';

export function AdminCategories() {
  const { user } = useAuth();
  const { categoryRecords, editCategory } = useCatalog();
  const [selected, setSelected] = useState<CategoryRecord | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  if (!user?.is_admin) return null;

  function select(category: CategoryRecord | null) {
    setSelected(category); setName(category?.name ?? ''); setError(''); setMessage('');
  }
  async function save() {
    const value = name.trim();
    if (!value || value.length > 100) { setError('Название должно содержать от 1 до 100 символов.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      await editCategory(value, selected?.slug ?? `category-${Date.now()}`, selected?.id);
      setSelected(null); setName(''); setMessage('Категория сохранена.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось сохранить категорию.'); }
    finally { setBusy(false); }
  }
  return <View style={[ui.panel, { gap: 16, marginTop: 24 }]}>
    <Text style={ui.heading}>Управление категориями</Text>
    <Text style={ui.body}>Выбери категорию, чтобы изменить название, или добавь новую.</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {categoryRecords.map(category => <Pressable key={category.id} accessibilityRole="button"
        accessibilityState={{ selected: selected?.id === category.id }} disabled={busy}
        onPress={() => select(category)} style={{ padding: 12, borderRadius: 12,
          backgroundColor: selected?.id === category.id ? c.primarySoft : c.bg }}>
        <Text style={{ color: c.text }}>{category.name}</Text>
      </Pressable>)}
    </View>
    <Field label={selected ? 'Новое название категории' : 'Название новой категории'}
      value={name} onChangeText={setName} editable={!busy} maxLength={100} />
    {!!error && <Text style={ui.error}>{error}</Text>}
    {!!message && <Text style={ui.body}>{message}</Text>}
    <Button title={selected ? 'Сохранить название' : 'Добавить категорию'} onPress={save} loading={busy} disabled={!name.trim()} />
    {!!selected && <Button title="Добавить новую категорию" secondary onPress={() => select(null)} disabled={busy} />}
  </View>;
}
