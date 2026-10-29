import { StyleSheet } from 'react-native';

export const palette = {
  bg: '#F5F5F0', card: '#FFFFFF', primary: '#25634D', primarySoft: '#E7EFE8',
  text: '#202C29', muted: '#6D7973', border: '#E0E5DF', gold: '#B27A33',
  dark: '#203E34', accent: '#E6EDC7', error: '#A93F3F', errorSoft: '#FFF0ED',
};
export const ui = StyleSheet.create({
  page: { width: '100%', maxWidth: 1040, alignSelf: 'center', padding: 24, paddingBottom: 40 },
  narrow: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  eyebrow: { color: palette.primary, fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 12 },
  title: { fontSize: 32, lineHeight: 39, fontWeight: '800', color: palette.text, letterSpacing: -1 },
  subtitle: { fontSize: 15, lineHeight: 23, color: palette.muted, marginTop: 10, marginBottom: 26 },
  heading: { fontSize: 20, fontWeight: '700', color: palette.text, letterSpacing: -0.4 },
  body: { fontSize: 14, lineHeight: 22, color: palette.muted },
  panel: { backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, borderRadius: 22, padding: 24 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { color: palette.text, fontSize: 13, fontWeight: '600', marginBottom: 9 },
  input: { backgroundColor: palette.card, color: palette.text, borderColor: palette.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 15, fontSize: 16, minHeight: 52 },
  field: { marginBottom: 20 },
  link: { color: palette.primary, fontSize: 14, fontWeight: '600' },
  error: { color: palette.error, backgroundColor: palette.errorSoft, padding: 14, borderRadius: 10, lineHeight: 20, marginBottom: 16 },
  chip: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 25, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.card },
  chipSelected: { backgroundColor: palette.primary, borderColor: palette.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: palette.muted },
  section: { marginTop: 30, marginBottom: 18 },
});
