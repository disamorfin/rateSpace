import { Stack } from 'expo-router';
import { CatalogProvider } from '../src/context/CatalogContext';
import { palette } from '../src/theme';
export default function RootLayout(){return <CatalogProvider><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:palette.bg}}}><Stack.Screen name="(tabs)"/><Stack.Screen name="product/[id]"/></Stack></CatalogProvider>}
