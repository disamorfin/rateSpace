import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";

import { useAuth } from "../../src/hooks/useAuth";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  return (
    <View style={{ flex: 1, padding: 20 }}>

      <Text style={{ fontSize: 24, fontWeight: "bold" }}>
        Мой профиль
      </Text>

      <Text>Логин: {user?.username}</Text>
      <Text>Email: {user?.email}</Text>

      <Pressable
        onPress={async () => {
          await logout();
          router.replace("/login");
        }}
        style={{ marginTop: 30 }}
      >
        <Text style={{ color: "red" }}>
          Выйти из аккаунта
        </Text>
      </Pressable>

    </View>
  );
}