import React from 'react';
import { StyleSheet, Text as RNText, TextProps } from 'react-native';

// Maps React Native fontWeight to the corresponding Inter font variant.
// This lets all existing StyleSheet fontWeight values work correctly with Inter.
const WEIGHT_MAP: Record<string, string> = {
  '100': 'Inter_300Light',
  '200': 'Inter_300Light',
  '300': 'Inter_300Light',
  '400': 'Inter_400Regular',
  normal: 'Inter_400Regular',
  '500': 'Inter_500Medium',
  '600': 'Inter_600SemiBold',
  '700': 'Inter_700Bold',
  bold: 'Inter_700Bold',
  '800': 'Inter_800ExtraBold',
  '900': 'Inter_900Black',
};

export function Text({ style, ...props }: TextProps) {
  const flat = StyleSheet.flatten(style);
  const weight = (flat?.fontWeight as string | undefined) ?? '400';
  const fontFamily = WEIGHT_MAP[weight] ?? 'Inter_400Regular';
  return <RNText style={[{ fontFamily }, style]} {...props} />;
}
