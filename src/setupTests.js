import React from 'react';
import { expect, vi, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

// Add custom jest-dom matchers
expect.extend(matchers);

// Clean up after each test
afterEach(() => {
  cleanup();
});

// Mock framer-motion to avoid animation-related test issues.
// Animation-only props are stripped so React doesn't warn about unknown DOM attributes.
const MOTION_ONLY_PROPS = new Set([
  'initial', 'animate', 'exit', 'variants', 'transition',
  'whileHover', 'whileTap', 'whileFocus', 'whileDrag', 'whileInView',
  'layout', 'layoutId', 'drag', 'dragConstraints',
  'onAnimationStart', 'onAnimationComplete',
]);

const createMotionComponent = (tag) => ({ children, ...props }) => {
  const domProps = Object.fromEntries(
    Object.entries(props).filter(([key]) => !MOTION_ONLY_PROPS.has(key))
  );
  return React.createElement(tag, domProps, children);
};

vi.mock('framer-motion', () => {
  const cache = {};
  return {
    motion: new Proxy({}, {
      get: (_, tag) => (cache[tag] ??= createMotionComponent(tag)),
    }),
    AnimatePresence: ({ children }) => children,
  };
});
