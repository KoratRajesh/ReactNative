import { Platform } from 'react-native';
import AnalyticsManager from './AnalyticsManager';
import { EventEnum } from './types';
import performance, { PerformanceObserver } from 'react-native-performance';

/**
 * Simplified frame tracking using react-native-performance library
 * Much simpler and more reliable than custom implementation
 */
class SimpleFrameTracker {
  private static instance: SimpleFrameTracker;
  private currentScreen = '';
  private isTracking = false;
  private observer: PerformanceObserver | null = null;
  private performanceEntries: PerformanceEntry[] = [];
  private lastReportTime = 0;

  // Configuration
  private readonly SLOW_FRAME_THRESHOLD = Platform.OS === 'ios' ? 16.67 : 16.67; // 60 FPS
  private readonly VERY_SLOW_FRAME_THRESHOLD = Platform.OS === 'ios' ? 50 : 50; // 3x slow frames (really bad)
  private readonly REPORT_INTERVAL = 60000; // Report every 60 seconds (less frequent)
  private readonly SAMPLING_RATE = 0.05; // Only track 5% of users (reduced from 10%)
  private readonly MIN_ENTRIES_FOR_REPORT = 20; // Minimum entries before reporting
  private readonly MIN_SLOW_OPERATIONS_FOR_REPORT = 5; // Must have at least 5 slow operations
  private readonly MIN_PERFORMANCE_SCORE_THRESHOLD = 70; // Only report if performance score < 70%

  private constructor() {
    this.setupPerformanceObserver();
  }

  static getInstance(): SimpleFrameTracker {
    if (!SimpleFrameTracker.instance) {
      SimpleFrameTracker.instance = new SimpleFrameTracker();
    }
    return SimpleFrameTracker.instance;
  }

  private setupPerformanceObserver(): void {
    try {
      // Create performance observer for measuring performance
      this.observer = new PerformanceObserver((list) => {
        if (!this.isTracking) return;

        const entries = list.getEntries();
        this.performanceEntries.push(...entries);

        // Check for report periodically
        this.checkForReport();
      });

      // Observe all available entry types
      this.observer.observe({
        entryTypes: ['measure', 'mark', 'navigation', 'paint'],
      });
    } catch (error) {
      console.warn(
        'SimpleFrameTracker: Performance observer setup failed',
        error
      );
    }
  }

  private checkForReport(): void {
    const now = Date.now();

    // Report every 60 seconds if we have enough data
    if (
      now - this.lastReportTime > this.REPORT_INTERVAL &&
      this.performanceEntries.length >= this.MIN_ENTRIES_FOR_REPORT
    ) {
      this.sendReport();
      this.resetData();
      this.lastReportTime = now;
    }
  }

  private sendReport(): void {
    const metrics = this.analyzePerformanceEntries();

    // Only report if there are SIGNIFICANT performance issues
    // Must meet ALL criteria:
    // 1. At least minimum slow operations
    // 2. Performance score is below threshold (indicating real problems)
    // 3. Has very slow operations (not just mildly slow ones)
    if (
      metrics.slowOperationsCount < this.MIN_SLOW_OPERATIONS_FOR_REPORT ||
      metrics.performanceScore >= this.MIN_PERFORMANCE_SCORE_THRESHOLD ||
      metrics.verySlowOperationsCount === 0
    ) {
      return;
    }

    console.log('>>logging SIGNIFICANT performance issues:', metrics);

    AnalyticsManager.logEvent({
      eventType: EventEnum.Performance,
      eventName: 'Significant Performance Issues',
      properties: {
        screenName: this.currentScreen,
        slowOperationsCount: metrics.slowOperationsCount,
        verySlowOperationsCount: metrics.verySlowOperationsCount, // New metric
        totalOperations: metrics.totalOperations,
        avgDuration: metrics.avgDuration,
        maxDuration: metrics.maxDuration,
        performanceScore: metrics.performanceScore,
        platform: Platform.OS,
        sessionId: AnalyticsManager.sessionId,
        reportInterval: this.REPORT_INTERVAL / 1000,
        timestamp: Date.now(),
        entryTypes: metrics.entryTypes,
        slowFrameThreshold: this.SLOW_FRAME_THRESHOLD,
        verySlowFrameThreshold: this.VERY_SLOW_FRAME_THRESHOLD,
      },
    });
  }

  private analyzePerformanceEntries(): {
    totalOperations: number;
    slowOperationsCount: number;
    verySlowOperationsCount: number;
    avgDuration: number;
    maxDuration: number;
    performanceScore: number;
    entryTypes: string[];
  } {
    if (this.performanceEntries.length === 0) {
      return {
        totalOperations: 0,
        slowOperationsCount: 0,
        verySlowOperationsCount: 0,
        avgDuration: 0,
        maxDuration: 0,
        performanceScore: 100,
        entryTypes: [],
      };
    }

    const durations = this.performanceEntries
      .filter((entry) => entry.duration !== undefined && entry.duration > 0)
      .map((entry) => entry.duration);

    const slowOperationsCount = durations.filter(
      (d) => d > this.SLOW_FRAME_THRESHOLD
    ).length;
    const verySlowOperationsCount = durations.filter(
      (d) => d > this.VERY_SLOW_FRAME_THRESHOLD
    ).length;
    const totalOperations = durations.length;
    const avgDuration =
      totalOperations > 0
        ? durations.reduce((a, b) => a + b, 0) / totalOperations
        : 0;
    const maxDuration = totalOperations > 0 ? Math.max(...durations) : 0;
    const performanceScore =
      totalOperations > 0
        ? Math.max(0, 100 - (slowOperationsCount / totalOperations) * 100)
        : 100;

    const entryTypes = [
      ...new Set(this.performanceEntries.map((entry) => entry.entryType)),
    ];

    return {
      totalOperations,
      slowOperationsCount,
      verySlowOperationsCount,
      avgDuration: Math.round(avgDuration * 100) / 100,
      maxDuration: Math.round(maxDuration * 100) / 100,
      performanceScore: Math.round(performanceScore * 100) / 100,
      entryTypes,
    };
  }

  private resetData(): void {
    this.performanceEntries = [];
  }

  /**
   * Start tracking for a specific screen
   */
  startTracking(screenName: string): void {
    // Only track for sampled users
    if (Math.random() > this.SAMPLING_RATE) {
      return;
    }

    this.currentScreen = screenName;
    this.isTracking = true;
    this.lastReportTime = Date.now();
    this.resetData();

    // Mark the start of screen tracking
    performance.mark(`screen-start-${screenName}`);

    // Create a measure for the screen duration
    try {
      // Clear any previous measures for this screen
      performance.clearMarks(`screen-start-${screenName}`);
      performance.mark(`screen-start-${screenName}`);
    } catch (error) {
      console.warn('SimpleFrameTracker: Failed to mark screen start', error);
    }
  }

  /**
   * Update current screen
   */
  updateScreen(screenName: string): void {
    if (!this.isTracking || this.currentScreen === screenName) {
      return;
    }

    // Send final report for previous screen
    this.sendReport();
    this.resetData();

    // Mark screen transition
    try {
      performance.mark(`screen-end-${this.currentScreen}`);

      // Measure screen duration
      performance.measure(
        `screen-duration-${this.currentScreen}`,
        `screen-start-${this.currentScreen}`,
        `screen-end-${this.currentScreen}`
      );

      // Start tracking new screen
      performance.mark(`screen-start-${screenName}`);
    } catch (error) {
      console.warn(
        'SimpleFrameTracker: Failed to measure screen transition',
        error
      );
    }

    this.currentScreen = screenName;
    this.lastReportTime = Date.now();
  }

  /**
   * Stop tracking
   */
  stopTracking(): void {
    if (!this.isTracking) {
      return;
    }

    // Send final report
    this.sendReport();
    this.resetData();

    this.isTracking = false;

    // Mark screen end
    try {
      performance.mark(`screen-end-${this.currentScreen}`);
      performance.measure(
        `screen-duration-${this.currentScreen}`,
        `screen-start-${this.currentScreen}`,
        `screen-end-${this.currentScreen}`
      );
    } catch (error) {
      console.warn('SimpleFrameTracker: Failed to mark screen end', error);
    }
  }

  /**
   * Manually trigger a performance measure (useful for testing)
   */
  measureOperation(name: string, startMark?: string, endMark?: string): void {
    if (!this.isTracking) return;

    try {
      if (startMark && endMark) {
        performance.measure(name, startMark, endMark);
      } else {
        // Create a simple mark for this operation
        performance.mark(`${name}-operation`);
      }
    } catch (error) {
      console.warn('SimpleFrameTracker: Failed to measure operation', error);
    }
  }

  /**
   * Get current metrics (for debugging)
   */
  getCurrentMetrics(): {
    isTracking: boolean;
    currentScreen: string;
    entriesCount: number;
    lastMetrics: {
      totalOperations: number;
      slowOperationsCount: number;
      verySlowOperationsCount: number;
      avgDuration: number;
      maxDuration: number;
      performanceScore: number;
      entryTypes: string[];
    };
  } {
    const lastMetrics = this.analyzePerformanceEntries();

    return {
      isTracking: this.isTracking,
      currentScreen: this.currentScreen,
      entriesCount: this.performanceEntries.length,
      lastMetrics,
    };
  }
}

export default SimpleFrameTracker;
