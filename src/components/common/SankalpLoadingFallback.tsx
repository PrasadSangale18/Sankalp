import React from 'react';

interface SankalpLoadingFallbackProps {
  message?: string;
  minHeight?: string | number;
}

/**
 * Clean silent fallback for lazy-loaded modules.
 * Returns null to eliminate all intrusive loading boxes and spinners.
 */
export const SankalpLoadingFallback: React.FC<SankalpLoadingFallbackProps> = () => {
  return null;
};

