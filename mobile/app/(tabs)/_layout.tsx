import { Tabs, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette as c } from '../../src/theme';
import { useAuth } from '../../src/hooks/useAuth';

export default function TabLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const insets = useSafeAreaInsets();
  if (isLoading) return <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={c.primary} /></View>;
  if (!isAuthenticated) return <Redirect href="/login" />;
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary, tabBarInactiveTintColor: c.muted, tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border, height: 66 + insets.bottom, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8) }, tabBarLabelStyle: { fontSize: 10, fontWeight: '600' } }}>
    <Tabs.Screen name="index" options={{ title: 'Главная', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'grid' : 'grid-outline'} size={21} color={color} /> }} />
    <Tabs.Screen name="search" options={{ title: 'Поиск', tabBarIcon: ({ color }) => <Ionicons name="search-outline" size={22} color={color} /> }} />
    <Tabs.Screen name="add" options={{ title: 'Добавить', tabBarIcon: () => <View style={{ backgroundColor: c.primary, width: 34, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="add" size={23} color="white" /></View> }} />
    <Tabs.Screen name="friends" options={{ title: 'Друзья', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'people' : 'people-outline'} size={22} color={color} /> }} />
    <Tabs.Screen name="profile" options={{ title: 'Профиль', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={21} color={color} /> }} />
  </Tabs>;
}
