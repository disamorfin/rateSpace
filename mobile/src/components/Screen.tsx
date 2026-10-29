import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette } from '../theme';

export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <SafeAreaView edges={['top', 'left', 'right']} style={[{ flex: 1, backgroundColor: palette.bg }, style]}>{children}</SafeAreaView>;
}
