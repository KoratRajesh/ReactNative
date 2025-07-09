/**
 * Performance Configuration for Lottie Animations
 * 
 * This file contains optimized settings for Lottie animations to reduce
 * slow frames and improve overall app performance.
 */

export const LOTTIE_PERFORMANCE_CONFIG = {
  // Standard configuration for most Lottie animations
  standard: {
    cacheComposition: true,
    hardwareAccelerationAndroid: true,
  },
  
  // Configuration for complex or large Lottie files
  complex: {
    cacheComposition: true,
    hardwareAccelerationAndroid: true,
    renderMode: 'HARDWARE' as const,
  },
  
  // Configuration for simple loader animations
  loader: {
    cacheComposition: true,
    hardwareAccelerationAndroid: true,
    loop: true,
    autoPlay: true,
  },
  
  // Configuration for one-time animations (e.g., celebrations)
  oneTime: {
    cacheComposition: false, // Don't cache one-time animations
    hardwareAccelerationAndroid: true,
    loop: false,
  },
} as const;

/**
 * Performance optimization guidelines:
 * 
 * 1. Enable cacheComposition for repeated animations
 * 2. Use hardwareAccelerationAndroid for smoother rendering
 * 3. Limit concurrent animations (max 3-4 at once)
 * 4. Use renderMode: 'HARDWARE' for complex animations
 * 5. Disable caching for one-time or rarely used animations
 * 6. Consider animation priority systems for better resource management
 */

export const ANIMATION_LIMITS = {
  MAX_CONCURRENT_ANIMATIONS: 4,
  CARD_CHANGE_TIME: 4400,
  PROGRESS_DURATION: 3200,
  RESET_DURATION: 500,
} as const;

export const PERFORMANCE_FLAGS = {
  ENABLE_ANIMATIONS: true, // Set to false for performance testing
  ENABLE_HARDWARE_ACCELERATION: true,
  ENABLE_LOTTIE_CACHING: true,
} as const; 