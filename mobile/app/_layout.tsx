import React from "react";
import { Stack } from "expo-router";

import { AuthProvider } from "../src/context/AuthContext";
import { CatalogProvider } from "../src/context/CatalogContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="product" />
        </Stack>
      </CatalogProvider>
    </AuthProvider>
  );
}
