import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/UI';
import { AdminCategories } from '../../src/components/AdminCategories';
import { useAuth } from '../../src/hooks/useAuth';
import { useCatalog } from '../../src/context/CatalogContext';
import { palette as c, ui } from '../../src/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { reviews } = useCatalog();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState('');
  const average = reviews.length ? (reviews.reduce((sum, r) => sum + r.score, 0) / reviews.length).toFixed(1) : '—';
  async function signOut() {
    setLeaving(true);
    try { await logout(); router.replace('/login'); }
    catch { setError('Не удалось выйти. Попробуй ещё раз.'); }
    finally { setLeaving(false); }
  }
  return <Screen><ScrollView contentContainerStyle={ui.page}>
    <Text style={ui.eyebrow}>ТВОЁ ПРОСТРАНСТВО</Text><Text style={ui.title}>Личный профиль</Text><Text style={ui.subtitle}>Всё, что ты попробовал и решил запомнить.</Text>
    <View style={[ui.panel, { gap: 22 }]}>
      <View style={[ui.row, { justifyContent: 'flex-start', flexWrap: 'wrap' }]}>
        <View style={{ width: 64, height: 64, backgroundColor: c.primarySoft, borderRadius: 22, justifyContent: 'center', alignItems: 'center' }}><Text style={{ color: c.primary, fontSize: 26, fontWeight: '700' }}>{user?.username?.slice(0, 1).toUpperCase() || 'R'}</Text></View>
        <View style={{ flex: 1, minWidth: 150 }}><Text style={ui.heading}>{user?.username}</Text><Text style={[ui.body, { marginTop: 5 }]} selectable>{user?.email}</Text></View>
        <Ionicons name="person-circle-outline" color={c.muted} size={26} />
      </View>
      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: c.border, paddingTop: 22 }}>
        <View style={{ flex: 1 }}><Text style={{ fontSize: 28, fontWeight: '800', color: c.text }}>{reviews.length}</Text><Text style={ui.body}>сохранённых оценок</Text></View>
        <View style={{ flex: 1 }}><Text style={{ fontSize: 28, fontWeight: '800', color: c.text }}>{average}</Text><Text style={ui.body}>средний балл</Text></View>
      </View>
    </View>
    <AdminCategories />
    <Text style={[ui.heading, ui.section]}>Мои оценки</Text>
    <View style={[ui.panel, { gap: 16 }]}>
      <Text style={ui.body}>Листай оценённые продукты, читай свои отзывы и выбирай категорию.</Text>
      <Button title="Открыть мои оценки и отзывы" onPress={() => router.push('/my-reviews')} />
    </View>
    <View style={{ marginTop: 28, gap: 14 }}>{!!error && <Text style={ui.error}>{error}</Text>}<Button title="Выйти из аккаунта" secondary loading={leaving} onPress={signOut} /></View>
  </ScrollView></Screen>;
}
