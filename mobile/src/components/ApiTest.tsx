import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  View,
} from "react-native";

import { getProducts, Product } from "../services/api";

export default function ApiTest() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  if (error) {
    return <Text>Ошибка: {error}</Text>;
  }

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>
        Продукты из PostgreSQL
      </Text>

      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text>Каталог пока пустой</Text>
        }
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 12 }}>
            <Text style={{ fontSize: 18 }}>
              {item.name}
            </Text>

            <Text>{item.description}</Text>
          </View>
        )}
      />
    </View>
  );
}
