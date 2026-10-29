import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { getProducts, Product } from '../services/api';
import { palette as c, ui } from '../theme';

export default function ApiTest() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    getProducts().then(data => { if (active) setProducts(data); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <View style={{ marginTop: 24 }}>
    <View style={[ui.row, { marginBottom: 16 }]}><Text style={ui.heading}>Общий каталог</Text><Text style={{ color: c.muted, fontSize: 11 }}>С СЕРВЕРА</Text></View>
    {loading ? <ActivityIndicator color={c.primary} /> : error ? <Text style={ui.body}>Каталог сейчас недоступен. Попробуй обновить страницу позже.</Text> : products.length ? products.map(product => <View key={product.id} style={[ui.panel, { marginBottom: 10, padding: 18 }]}><Text style={{ fontSize: 16, fontWeight: '700', color: c.text }}>{product.name}</Text>{!!product.description && <Text style={[ui.body, { marginTop: 6 }]}>{product.description}</Text>}</View>) : <View style={ui.panel}><Text style={ui.body}>В общем каталоге пока нет продуктов.</Text></View>}
  </View>;
}
