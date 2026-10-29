import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../hooks/useAuth';
import { Product } from '../types';
import { Button, Field } from './UI';
import { palette as c, ui } from '../theme';

export function AdminProductEditor({ product }: { product: Product }) {
  const { user } = useAuth();
  const { updateProductName, uploadPhoto } = useCatalog();
  const [name, setName] = useState(product.name);
  const [busy, setBusy] = useState<'name' | 'photo' | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { setName(product.name); }, [product.id, product.name]);
  useEffect(() => { setError(''); setMessage(''); }, [product.id]);
  if (!user?.is_admin) return null;
  async function saveName() {
    if (busy) return;
    if (!name.trim()) return setError('Название не может быть пустым.');
    setBusy('name'); setError(''); setMessage('');
    try { await updateProductName(product.id, name); setMessage('Название сохранено.'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Не удалось сохранить название.'); }
    finally { setBusy(null); }
  }
  async function choosePhoto() {
    if (busy) return;
    setBusy('photo');
    setError(''); setMessage('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.9,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      // Normalize HEIC/PNG/etc. to JPEG before sending from iPhone or the browser.
      const context = ImageManipulator.ImageManipulator.manipulate(asset.uri);
      const scale = Math.min(1, 1600 / Math.max(asset.width, asset.height));
      if (scale < 1) context.resize({ width: Math.round(asset.width * scale), height: Math.round(asset.height * scale) });
      const rendered = await context.renderAsync();
      const jpeg = await rendered.saveAsync({ format: ImageManipulator.SaveFormat.JPEG, compress: 0.85 });
      await uploadPhoto(product.id, jpeg.uri);
      setMessage('Фотография сохранена и доступна всем пользователям.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось загрузить фотографию.'); }
    finally { setBusy(null); }
  }
  return <View style={[ui.panel, { marginBottom: 24 }]}>
    <Text style={ui.eyebrow}>УПРАВЛЕНИЕ ПРОДУКТОМ</Text>
    <Text style={[ui.heading, { marginBottom: 20 }]}>Редактирование</Text>
    <Field label="Название продукта" value={name} onChangeText={setName} maxLength={200} editable={!busy} />
    <Button title="Сохранить название" loading={busy === 'name'} disabled={!!busy} onPress={saveName} />
    <View style={{ height: 14 }} />
    <Button title={product.imageUrl ? 'Заменить фотографию' : 'Добавить фотографию'} secondary loading={busy === 'photo'} disabled={!!busy} onPress={choosePhoto} />
    <Text style={[ui.body, { marginTop: 12 }]}>{Platform.OS === 'web' ? 'Выбери файл изображения на компьютере.' : 'Выбери фотографию в галерее.'} Фото сохраняется на сервере. Максимум 10 МБ после подготовки.</Text>
    {!!error && <Text accessibilityRole="alert" style={[ui.error, { marginTop: 14 }]}>{error}</Text>}
    {!!message && <Text accessibilityLiveRegion="polite" style={{ color: c.primary, lineHeight: 21, marginTop: 14 }}>{message}</Text>}
  </View>;
}
