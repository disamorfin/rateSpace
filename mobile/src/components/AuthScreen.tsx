import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { Screen } from './Screen';
import { Brand, Button, Field } from './UI';
import { palette as c, ui } from '../theme';

export function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const registering = mode === 'register';
  const { login, register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const wide = useWindowDimensions().width >= 820;
  async function submit() {
    if (loading) return;
    if (!username.trim() || !password || (registering && !email.trim())) return setError('Заполни все обязательные поля.');
    if (registering && password.length < 8) return setError('Пароль должен содержать минимум 8 символов.');
    if (registering && password !== repeat) return setError('Пароли не совпадают.');
    setLoading(true); setError('');
    try {
      if (registering) await register({ username: username.trim(), email: email.trim(), password });
      else await login(username.trim(), password);
      router.replace('/(tabs)');
    } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось войти. Попробуй ещё раз.'); }
    finally { setLoading(false); }
  }
  return <Screen><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[ui.page, { flexGrow: 1, justifyContent: 'center', maxWidth: 1120 }]}>
      <View style={{ marginBottom: 32 }}><Brand /></View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 60 : 28, alignItems: 'stretch' }}>
        <View style={[styles.story, { flex: wide ? 1 : undefined, minHeight: wide ? 510 : 190 }]}>
          <View style={styles.orbit} />
          <Text style={styles.kicker}>У КАЖДОГО СВОЙ ВКУС</Text>
          <Text style={[styles.storyTitle, { fontSize: wide ? 44 : 29, lineHeight: wide ? 51 : 36 }]}>Твои открытия.{ '\n' }Твои впечатления.{ '\n' }Твой RateSpace.</Text>
          {wide && <View style={{ marginTop: 'auto', paddingTop: 60 }}><Ionicons name="layers-outline" size={34} color={c.accent} /><Text style={styles.storyText}>Собирай всё, что стоит попробовать снова.</Text><View style={styles.storyRule} /><Text style={styles.kicker}>ОДНА ОЦЕНКА. ТВОЁ МНЕНИЕ.</Text></View>}
        </View>
        <View style={{ flex: wide ? 1 : undefined, paddingVertical: wide ? 25 : 0 }}>
          <Text style={ui.eyebrow}>{registering ? 'ПЕРВОЕ ЗНАКОМСТВО' : 'ПРОДОЛЖИМ КОЛЛЕКЦИЮ'}</Text>
          <Text style={ui.title}>{registering ? 'Создать аккаунт' : 'С возвращением'}</Text>
          <Text style={ui.subtitle}>{registering ? 'Сохраняй оценки и находи новые любимые продукты.' : 'Войди, чтобы вернуться к своим впечатлениям.'}</Text>
          <Field label="Логин" placeholder="Твой логин" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} autoComplete="username" />
          {registering && <Field label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" />}
          <Field label="Пароль" placeholder={registering ? 'Не менее 8 символов' : 'Введи пароль'} secureTextEntry value={password} onChangeText={setPassword} autoComplete={registering ? 'new-password' : 'current-password'} onSubmitEditing={registering ? undefined : submit} />
          {registering && <Field label="Повтори пароль" placeholder="Ещё раз, чтобы не ошибиться" secureTextEntry value={repeat} onChangeText={setRepeat} autoComplete="new-password" onSubmitEditing={submit} />}
          {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
          <Button title={registering ? 'Создать аккаунт' : 'Войти'} loading={loading} onPress={submit} />
          <View style={{ alignItems: 'center', gap: 7, marginTop: 24 }}><Text style={ui.body}>{registering ? 'Уже есть аккаунт?' : 'Первый раз здесь?'}</Text><Pressable accessibilityRole="button" disabled={loading} onPress={() => router.replace(registering ? '/login' : '/register')}><Text style={ui.link}>{registering ? 'Войти в RateSpace' : 'Зарегистрироваться'}</Text></Pressable></View>
        </View>
      </View>
    </ScrollView>
  </KeyboardAvoidingView></Screen>;
}
const styles = StyleSheet.create({
  story: { backgroundColor: c.dark, borderRadius: 26, padding: 30, overflow: 'hidden' },
  kicker: { fontSize: 10, fontWeight: '700', letterSpacing: 1.7, color: c.accent, marginBottom: 20 },
  storyTitle: { fontWeight: '700', letterSpacing: -1.4, color: '#F5F7EE' },
  storyText: { color: '#C2D0C8', fontSize: 16, lineHeight: 25, marginTop: 18, maxWidth: 260 },
  storyRule: { height: 1, backgroundColor: '#4B6358', marginVertical: 28 },
  orbit: { position: 'absolute', width: 280, height: 280, borderRadius: 140, borderWidth: 1, borderColor: '#53694D', right: -100, top: 40 },
});
