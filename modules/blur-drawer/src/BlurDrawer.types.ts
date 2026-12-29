import type { ReactNode, Ref } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';

export type BlurDrawerSide = 'left' | 'right';

/**
 * The colour over the blur, as a gradient from the drawer's side (`near`) to the far side (`far`).
 * Use colours with some transparency, or the blur is hidden.
 */
export type BlurDrawerTint = {
  near: ColorValue;
  far: ColorValue;
};

export type BlurDrawerRef = {
  open: () => void;
  close: () => void;
  toggle: () => void;
};

export type BlurDrawerProps = {
  ref?: Ref<BlurDrawerRef>;

  /** The app. It stays where it is while the drawer opens over it. */
  children?: ReactNode;

  /** The part of the drawer that slides in with the finger. */
  drawer: ReactNode;

  /**
   * A part of the drawer that keeps its place and only fades in, for example a bar with buttons at
   * the bottom. It covers the whole screen and lets presses through where it is empty.
   */
  footer?: ReactNode;

  /** Whether the drawer is open. Leave it out to let the drawer keep its own state. */
  open?: boolean;

  /**
   * Whether the drawer starts open, when `open` is left out.
   * @default false
   */
  defaultOpen?: boolean;

  /** Called when a drag, a press outside or the back button opens or closes the drawer. */
  onOpenChange?: (open: boolean) => void;

  /** Called when the drawer has come to rest. */
  onTransitionEnd?: (open: boolean) => void;

  /**
   * Called on every frame while the drawer moves. 0 is closed, 1 is open, and it goes above 1 while
   * the drawer is pulled past open.
   */
  onProgress?: (progress: number) => void;

  /**
   * The side the drawer comes from.
   * @default 'left'
   */
  side?: BlurDrawerSide;

  /**
   * How wide the sliding part is. A press beside it closes the drawer.
   * @default '80%'
   */
  drawerWidth?: number | `${number}%`;

  /**
   * How far the drawer slides, in points. The finger moves the drawer one to one, so this is also
   * how far you drag to open it.
   * @default 40% of the width, at most 172
   */
  slideDistance?: number;

  /**
   * Whether the drawer follows the finger. `open` and the ref work either way.
   * @default true
   */
  gestureEnabled?: boolean;

  /**
   * How far from the side an opening drag may start, in points. `'full'` is anywhere.
   * @default 'full'
   */
  edgeWidth?: number | 'full';

  /**
   * The strength of the blur at the drawer's side, in points.
   * @default 24
   */
  blurRadius?: number;

  /**
   * The share of `blurRadius` that is left at the far side, from 0 (sharp) to 1 (the same).
   * @default 0.3
   */
  blurFalloff?: number;

  /**
   * The colour over the blur. `'auto'` follows the colour scheme of the device.
   * @default 'auto'
   */
  tint?: 'auto' | 'light' | 'dark' | BlurDrawerTint;

  /**
   * The height at the bottom over which the sliding part fades out, in points. It keeps a long list
   * from showing through the `footer`.
   * @default 0
   */
  bottomFade?: number;

  /**
   * Whether the drawer covers an open keyboard. The keyboard stays open under it. When this is
   * false the keyboard stays on top.
   * @default true
   */
  overKeyboard?: boolean;

  /**
   * Whether a press beside the drawer closes it.
   * @default true
   */
  closeOnPressOutside?: boolean;

  /**
   * How the blur is made on iOS. `'variable'` changes the radius across the screen, with a Core
   * Animation filter that is private API. `'system'` uses public API only: a light system blur
   * everywhere, and a stronger one over it that fades out to the far side.
   * @default 'variable'
   * @platform ios
   */
  iosBlurMethod?: 'variable' | 'system';

  style?: StyleProp<ViewStyle>;
};
