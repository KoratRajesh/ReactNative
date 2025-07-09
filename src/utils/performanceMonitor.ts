/**
 * Performance Monitoring Utility
 * 
 * Helps track animation performance and identify slow frames
 */

import React from 'react';
import { InteractionManager } from 'react-native';

class PerformanceMonitor {
  private frameDropCount = 0;
  private animationCount = 0;
  private startTime = 0;
  
  /**
   * Start monitoring performance for a session
   */
  startMonitoring() {
    this.frameDropCount = 0;
    this.animationCount = 0;
    this.startTime = performance.now();
  }
  
  /**
   * Log when an animation starts
   */
  logAnimationStart(animationType: string) {
    this.animationCount++;
    if (__DEV__) {
      console.log(`[Performance] Animation started: ${animationType}, Total active: ${this.animationCount}`);
    }
  }
  
  /**
   * Log when an animation ends
   */
  logAnimationEnd(animationType: string) {
    this.animationCount = Math.max(0, this.animationCount - 1);
    if (__DEV__) {
      console.log(`[Performance] Animation ended: ${animationType}, Total active: ${this.animationCount}`);
    }
  }
  
  /**
   * Check if we have too many concurrent animations
   */
  isOverAnimationLimit(): boolean {
    return this.animationCount > 4;
  }
  
  /**
   * Wait for all interactions to complete before executing callback
   */
  runAfterInteractions(callback: () => void) {
    InteractionManager.runAfterInteractions(callback);
  }
  
  /**
   * Generate performance report
   */
  generateReport() {
    const duration = performance.now() - this.startTime;
    return {
      sessionDuration: duration,
      frameDrops: this.frameDropCount,
      activeAnimations: this.animationCount,
      averageFrameDropRate: this.frameDropCount / (duration / 1000),
    };
  }
  
  /**
   * Reset monitoring counters
   */
  reset() {
    this.frameDropCount = 0;
    this.animationCount = 0;
    this.startTime = performance.now();
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * HOC to wrap components with performance monitoring
 */
export function withPerformanceMonitoring<T extends object>(
  Component: React.ComponentType<T>,
  componentName: string
) {
  const PerformanceMonitoredComponent = (props: T) => {
    const startTime = React.useRef(performance.now());
    
    React.useEffect(() => {
      const renderTime = performance.now() - startTime.current;
      if (__DEV__ && renderTime > 16) { // More than one frame
        console.warn(`[Performance] Slow render detected in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    });
    
    return React.createElement(Component, props);
  };
  
  return PerformanceMonitoredComponent;
} 