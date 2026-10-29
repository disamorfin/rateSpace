import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { Button, EmptyState } from '../../src/components/UI';
import { ui } from '../../src/theme';

export default function Friends() {
  return <Screen><ScrollView contentContainerStyle={ui.page}><View style={ui.narrow}>
    <Text style={ui.eyebrow}>ВПЕЧАТЛЕНИЯ БЛИЗКИХ</Text><Text style={ui.title}>В хорошей компании</Text>
    <Text style={ui.subtitle}>Открывать новое интереснее, когда есть с кем сравнить впечатления.</Text>
    <EmptyState icon="people-outline" title="Здесь будут твои друзья" description="Лента друзей ещё в разработке. Позже здесь появятся их оценки, отзывы и новые открытия." />
    <View style={[ui.panel, { marginTop: 20, gap: 12 }]}><Text style={ui.heading}>Начни со своего вкуса</Text><Text style={ui.body}>Пока можно собрать личную коллекцию оценок и запомнить продукты, к которым хочется вернуться.</Text><Button title="Перейти в каталог" secondary onPress={() => router.push('/search')} /></View>
  </View></ScrollView></Screen>;
}
