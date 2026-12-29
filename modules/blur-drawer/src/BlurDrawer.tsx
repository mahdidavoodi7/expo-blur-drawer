import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View, useColorScheme } from 'react-native';

import type { BlurDrawerProps } from './BlurDrawer.types';
import {
  NativeBlurDrawer,
  NativeFooter,
  NativePanel,
  type NativeProgressEvent,
  type NativeStateChangeEvent,
  type NativeTransitionEndEvent,
} from './NativeBlurDrawer';
import { BlurDrawerContext } from './context';
import { resolveTint } from './tint';

export function BlurDrawer({
  ref,
  children,
  drawer,
  footer,
  open,
  defaultOpen = false,
  onOpenChange,
  onTransitionEnd,
  onProgress,
  side = 'left',
  drawerWidth = '80%',
  slideDistance,
  gestureEnabled = true,
  edgeWidth = 'full',
  blurRadius = 24,
  blurFalloff = 0.3,
  tint = 'auto',
  bottomFade = 0,
  overKeyboard = true,
  closeOnPressOutside = true,
  iosBlurMethod = 'variable',
  style,
}: BlurDrawerProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [eventCount, setEventCount] = useState(0);
  const isOpen = open ?? ownOpen;

  // The latest values for the callbacks below, so the context value stays the same between renders.
  const latest = useRef({ isOpen, onOpenChange });
  useEffect(() => {
    latest.current = { isOpen, onOpenChange };
  });

  const change = useCallback((next: boolean) => {
    if (next === latest.current.isOpen) {
      return;
    }
    setOwnOpen(next);
    latest.current.onOpenChange?.(next);
  }, []);

  const context = useMemo(
    () => ({
      isOpen,
      open: () => change(true),
      close: () => change(false),
      toggle: () => change(!latest.current.isOpen),
    }),
    [change, isOpen]
  );
  useImperativeHandle(
    ref,
    () => ({ open: context.open, close: context.close, toggle: context.toggle }),
    [context]
  );

  const handleStateChange = useCallback(
    ({ nativeEvent }: NativeStateChangeEvent) => {
      // Native gets the count back together with the next `open`. When a parent keeps the old
      // `open`, native sees the new count with a different value and moves the drawer back.
      setEventCount(nativeEvent.eventCount);
      change(nativeEvent.open);
    },
    [change]
  );
  const handleTransitionEnd = useCallback(
    ({ nativeEvent }: NativeTransitionEndEvent) => onTransitionEnd?.(nativeEvent.open),
    [onTransitionEnd]
  );
  const handleProgress = useCallback(
    ({ nativeEvent }: NativeProgressEvent) => onProgress?.(nativeEvent.progress),
    [onProgress]
  );

  useEffect(() => {
    if (Platform.OS !== 'android' || !isOpen) {
      return;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      change(false);
      return true;
    });
    return () => subscription.remove();
  }, [change, isOpen]);

  const { near, far } = resolveTint(tint, useColorScheme());

  return (
    <BlurDrawerContext value={context}>
      <NativeBlurDrawer
        style={[styles.root, style]}
        open={isOpen}
        eventCount={eventCount}
        side={side}
        gestureEnabled={gestureEnabled}
        edgeWidth={edgeWidth === 'full' ? -1 : edgeWidth}
        slideDistance={slideDistance ?? -1}
        blurRadius={blurRadius}
        blurFalloff={blurFalloff}
        iosBlurMethod={iosBlurMethod}
        tintNear={near}
        tintFar={far}
        bottomFade={bottomFade}
        overKeyboard={overKeyboard}
        closeOnPressOutside={closeOnPressOutside}
        emitsProgress={onProgress != null}
        onNativeStateChange={handleStateChange}
        onNativeTransitionEnd={handleTransitionEnd}
        onNativeProgress={onProgress ? handleProgress : undefined}
      >
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          {children}
        </View>
        <NativePanel
          style={[
            styles.panel,
            side === 'left' ? styles.left : styles.right,
            { width: drawerWidth },
          ]}
        >
          {drawer}
        </NativePanel>
        {footer != null && (
          <NativeFooter style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {footer}
          </NativeFooter>
        )}
      </NativeBlurDrawer>
    </BlurDrawerContext>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  left: {
    left: 0,
  },
  right: {
    right: 0,
  },
});
