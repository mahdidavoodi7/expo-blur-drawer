import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const BODY = require('../assets/pip.png');

type PipProps = {
  size: number;
  /** Blinks now and then. Leave it off for small copies in a list. */
  alive?: boolean;
};

/** The assistant you chat with. */
export function Pip({ size, alive = false }: PipProps) {
  const lids = useSharedValue(1);

  useEffect(() => {
    if (!alive) return;
    const blink = (delay: number) => [
      withDelay(delay, withTiming(0.08, { duration: 70, easing: Easing.out(Easing.quad) })),
      withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }),
    ];
    lids.set(withRepeat(withSequence(...blink(2800), ...blink(3600), ...blink(90)), -1));
  }, [alive, lids]);

  const eyes = useAnimatedStyle(() => ({ transform: [{ scaleY: lids.get() }] }));
  const eye = {
    width: size * 0.078,
    height: size * 0.125,
    borderRadius: size * 0.04,
  };

  return (
    <View style={{ width: size, height: size }}>
      <Image source={BODY} style={{ width: size, height: size }} />
      <Animated.View
        style={[styles.eyes, { left: size * 0.37, top: size * 0.545, gap: size * 0.09 }, eyes]}
      >
        <View style={[styles.eye, eye]} />
        <View style={[styles.eye, eye]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  eyes: { position: 'absolute', flexDirection: 'row' },
  eye: { backgroundColor: '#2A1D18' },
});
