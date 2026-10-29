import React from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { palette as c, ui } from '../theme';

export function Brand() {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
    <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="layers-outline" color="white" size={20} />
    </View>
    <Text style={{ fontSize: 20, fontWeight: '800', color: c.text, letterSpacing: -0.6 }}>rate<Text style={{ color: c.primary }}>space</Text></Text>
  </View>;
}

export function Button({ title, onPress, loading = false, secondary = false, disabled = false }: {
  title: string; onPress: () => void; loading?: boolean; secondary?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" disabled={disabled || loading} onPress={onPress}
    style={({ pressed }) => ({ minHeight: 52, paddingHorizontal: 20, paddingVertical: 15, borderRadius: 12, backgroundColor: secondary ? c.primarySoft : c.primary, alignItems: 'center', justifyContent: 'center', opacity: disabled || loading ? 0.55 : pressed ? 0.8 : 1 })}>
    {loading ? <ActivityIndicator color={secondary ? c.primary : 'white'} /> : <Text style={{ fontSize: 15, fontWeight: '700', color: secondary ? c.primary : 'white' }}>{title}</Text>}
  </Pressable>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={ui.field}><Text style={ui.label}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor={c.muted} {...props} style={[ui.input, props.style]} /></View>;
}

export function EmptyState({ icon, title, description }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; description: string }) {
  return <View style={[ui.panel, { alignItems: 'center', paddingVertical: 42, gap: 12 }]}>
    <View style={{ width: 64, height: 64, backgroundColor: c.primarySoft, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}><Ionicons name={icon} size={28} color={c.primary} /></View>
    <Text style={[ui.heading, { textAlign: 'center' }]}>{title}</Text>
    <Text style={[ui.body, { textAlign: 'center', maxWidth: 340 }]}>{description}</Text>
  </View>;
}
