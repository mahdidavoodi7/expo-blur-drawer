import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { useTheme } from './theme';

/** Three dots that take turns while the answer is on its way. */
export function TypingBubble() {
  const theme = useTheme();
  const clock = useSharedValue(0);

  useEffect(() => {
    clock.set(withRepeat(withTiming(1, { duration: 1200, easing: Easing.linear }), -1));
  }, [clock]);

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      accessibilityLabel="Pip is typing"
      style={[styles.bubble, { backgroundColor: theme.bubble }]}
    >
      {[0, 1, 2].map((index) => (
        <Dot key={index} index={index} clock={clock} color={theme.secondary} />
      ))}
    </Animated.View>
  );
}

function Dot({
  index,
  clock,
  color,
}: {
  index: number;
  clock: SharedValue<number>;
  color: string;
}) {
  const style = useAnimatedStyle(() => {
    const wave = Math.max(0, Math.sin((clock.get() - index * 0.14) * 2 * Math.PI));
    return { opacity: 0.35 + 0.55 * wave, transform: [{ translateY: -2.5 * wave }] };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  bubble: {
    alignSelf: 'flex-start',
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: { width: 9, height: 9, borderRadius: 4.5 },
});
