import { createContext, useContext } from 'react';

export type BlurDrawerContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
};

export const BlurDrawerContext = createContext<BlurDrawerContextValue | null>(null);

/** Opens and closes the nearest drawer. Works in the app and in the drawer itself. */
export function useBlurDrawer(): BlurDrawerContextValue {
  const value = useContext(BlurDrawerContext);
  if (!value) {
    throw new Error('useBlurDrawer has to be used inside a <BlurDrawer>.');
  }
  return value;
}
