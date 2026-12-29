import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

const ICONS = {
  add: { ios: 'plus', android: 'add' },
  call: { ios: 'phone', android: 'call' },
  compose: { ios: 'square.and.pencil', android: 'edit_square' },
  home: { ios: 'house', android: 'home' },
  mic: { ios: 'mic', android: 'mic' },
  saved: { ios: 'bookmark', android: 'bookmark' },
  search: { ios: 'magnifyingglass', android: 'search' },
  send: { ios: 'arrow.up', android: 'arrow_upward' },
  settings: { ios: 'gearshape', android: 'settings' },
} satisfies Record<string, SymbolViewProps['name']>;

type IconProps = {
  name: keyof typeof ICONS;
  color: ColorValue;
  size?: number;
};

/** SF Symbols on iOS, Material Symbols on Android. */
export function Icon({ name, color, size = 22 }: IconProps) {
  return (
    <SymbolView
      name={ICONS[name]}
      tintColor={color}
      size={size}
      weight="medium"
      style={{ width: size, height: size }}
    />
  );
}
