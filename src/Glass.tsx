import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from './theme';

const HAS_GLASS = isLiquidGlassAvailable();

type GlassProps = ViewProps & {
  /** Fills the glass with a colour, for the main button. */
  tint?: string;
  /** Lets the glass react to touches. */
  interactive?: boolean;
};

/** Liquid glass on iOS 26 and later, and a plain translucent surface everywhere else. */
export function Glass({ tint, interactive = false, style, ...props }: GlassProps) {
  const theme = useTheme();

  if (HAS_GLASS) {
    return (
      <GlassView
        glassEffectStyle="regular"
        isInteractive={interactive}
        tintColor={tint}
        style={style}
        {...props}
      />
    );
  }
  return (
    <View
      style={[
        styles.plain,
        {
          backgroundColor: tint ?? theme.bar,
          borderColor: tint ?? theme.border,
          boxShadow: theme.shadow,
        },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  plain: { borderWidth: StyleSheet.hairlineWidth },
});
