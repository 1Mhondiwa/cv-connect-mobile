import { useMemo } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';

// The same colours as the web app
const LIGHT = {
  surface: '#ffffff', page: '#f9fafb', muted: '#f3f4f6', line: '#e5e7eb', input: '#d1d5db',
  ink: '#111827', inkSoft: '#4b5563',
  accent: '#fd680e', accentFill: '#c2480a', accentText: '#c2480a', accentInk: '#8a3507', accentSoft: '#fff4ec', accentLine: '#fee0cd',
  goodInk: '#065f46', goodSoft: '#d1fae5', infoInk: '#1e40af', infoSoft: '#dbeafe',
  warningInk: '#854d0e', warningSoft: '#fef3c7', badInk: '#991b1b', badSoft: '#fee2e2', badFill: '#b91c1c',
};

const DARK = {
  surface: '#171a20', page: '#0f1115', muted: '#252a32', line: '#2c313a', input: '#3d444f',
  ink: '#f3f4f6', inkSoft: '#a9b2bf',
  accent: '#fd680e', accentFill: '#c2480a', accentText: '#ff9a5c', accentInk: '#ffbd94', accentSoft: '#2c1c12', accentLine: '#5b2f17',
  goodInk: '#6ee7b7', goodSoft: '#0f3528', infoInk: '#a5c4fd', infoSoft: '#1a2b4d',
  warningInk: '#fcd34d', warningSoft: '#3a2c0c', badInk: '#fca5a5', badSoft: '#431a1a', badFill: '#b91c1c',
};

export const FONTS = { regular: 'Poppins_400Regular', medium: 'Poppins_500Medium', semibold: 'Poppins_600SemiBold' };
export const RADIUS = 16;
// Small enough for a thumb to miss is too small
export const TOUCH = 44;

export const useTheme = () => {
  const isDark = useColorScheme() === 'dark';
  return isDark ? DARK : LIGHT;
};

// Turns `(colors) => styles` into styles that follow the phone's light or dark setting.
export const useStyles = (create) => {
  const colors = useTheme();
  return useMemo(() => StyleSheet.create(create(colors)), [colors, create]);
};
