'use client';

import { createContext, useContext } from 'react';

// The standalone homepage starts immediately. Only the story delays its effects.
export const HomeMotion = createContext(true);
export function useHomeMotion() {
  return useContext(HomeMotion);
}
