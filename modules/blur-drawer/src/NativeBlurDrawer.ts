import { requireNativeView } from 'expo';
import type { ComponentType } from 'react';
import type { ColorValue, NativeSyntheticEvent, ViewProps } from 'react-native';

import type { BlurDrawerSide } from './BlurDrawer.types';

export type NativeStateChangeEvent = NativeSyntheticEvent<{ open: boolean; eventCount: number }>;
export type NativeTransitionEndEvent = NativeSyntheticEvent<{ open: boolean }>;
export type NativeProgressEvent = NativeSyntheticEvent<{ progress: number }>;

export type NativeBlurDrawerProps = ViewProps & {
  open: boolean;
  /** The last change from native that JavaScript has seen. Native ignores `open` when it is old. */
  eventCount: number;
  side: BlurDrawerSide;
  gestureEnabled: boolean;
  /** -1 is anywhere. */
  edgeWidth: number;
  /** -1 is the default. */
  slideDistance: number;
  blurRadius: number;
  blurFalloff: number;
  iosBlurMethod: 'variable' | 'system';
  tintNear: ColorValue;
  tintFar: ColorValue;
  bottomFade: number;
  overKeyboard: boolean;
  closeOnPressOutside: boolean;
  emitsProgress: boolean;
  onNativeStateChange: (event: NativeStateChangeEvent) => void;
  onNativeTransitionEnd: (event: NativeTransitionEndEvent) => void;
  onNativeProgress?: (event: NativeProgressEvent) => void;
};

export const NativeBlurDrawer: ComponentType<NativeBlurDrawerProps> = requireNativeView(
  'BlurDrawer',
  'BlurDrawerView'
);

export const NativePanel: ComponentType<ViewProps> = requireNativeView(
  'BlurDrawer',
  'BlurDrawerPanelView'
);

export const NativeFooter: ComponentType<ViewProps> = requireNativeView(
  'BlurDrawer',
  'BlurDrawerFooterView'
);
