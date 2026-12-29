import type { BlurDrawerProps, BlurDrawerTint } from './BlurDrawer.types';

/** Greyer at the drawer's side, so the menu reads well on any content behind it. */
export const LIGHT_TINT: BlurDrawerTint = {
  near: 'rgba(200, 200, 201, 0.7)',
  far: 'rgba(255, 255, 255, 0.35)',
};

export const DARK_TINT: BlurDrawerTint = {
  near: 'rgba(12, 12, 13, 0.78)',
  far: 'rgba(0, 0, 0, 0.4)',
};

export function resolveTint(
  tint: BlurDrawerProps['tint'],
  colorScheme: string | null | undefined
): BlurDrawerTint {
  if (typeof tint === 'object') {
    return tint;
  }
  if (tint === 'light') {
    return LIGHT_TINT;
  }
  if (tint === 'dark') {
    return DARK_TINT;
  }
  return colorScheme === 'dark' ? DARK_TINT : LIGHT_TINT;
}
