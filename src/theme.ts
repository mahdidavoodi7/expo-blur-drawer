import { useColorScheme } from 'react-native';

const light = {
  background: '#FAFAFA',
  backgroundClear: '#FAFAFA00',
  bubble: '#EFEFF0',
  text: '#0B0B0C',
  secondary: '#808086',
  border: 'rgba(0, 0, 0, 0.06)',
  bar: 'rgba(255, 255, 255, 0.94)',
  shadow: '0 2px 14px rgba(0, 0, 0, 0.07)',
  blue: '#0099FF',
};

const dark: typeof light = {
  background: '#0B0B0C',
  backgroundClear: '#0B0B0C00',
  bubble: '#1F1F21',
  text: '#F5F5F6',
  secondary: '#8E8E93',
  border: 'rgba(255, 255, 255, 0.09)',
  bar: 'rgba(40, 40, 42, 0.94)',
  shadow: '0 2px 14px rgba(0, 0, 0, 0.35)',
  blue: '#0A84FF',
};

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}
