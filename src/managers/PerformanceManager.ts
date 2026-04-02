/* eslint-disable */
import perf, { FirebasePerformanceTypes } from '@react-native-firebase/perf';

class PerformanceManager {
  private static userId: string = '';
  private static activeScreenTrace: FirebasePerformanceTypes.Trace | null =
    null;

  /**
   * Call once at app startup (before any network requests).
   * Disables the Gradle plugin's automatic OkHttp + screen instrumentation
   * so native Activity names (MainActivity) don't pollute the traces.
   * JS screen names are tracked manually via startScreenTrace.
   */
  static initialize() {
    try {
      perf().dataCollectionEnabled = true;
      // NOTE: instrumentationEnabled controls Gradle bytecode instrumentation.
      // Setting it false was blocking manual traces too — keep it enabled.
    } catch (e) {
      if (__DEV__) console.warn('[PerfManager] initialize failed', e);
    }
  }

  static setUserId(userId: string) {
    PerformanceManager.userId = userId;
  }

  /**
   * Call on every React Navigation screen change.
   * Stops the previous screen trace and starts one for the new screen.
   * Traces appear in Firebase console under Performance → Custom traces
   * as "screen_<ScreenName>" and are filterable by userId.
   */
  static async startScreenTrace(screenName: string) {
    try {
      if (PerformanceManager.activeScreenTrace) {
        await PerformanceManager.activeScreenTrace.stop();
        PerformanceManager.activeScreenTrace = null;
      }
      const trace = perf().newTrace(`screen_${screenName}`);
      if (PerformanceManager.userId) {
        trace.putAttribute('userId', PerformanceManager.userId);
      }
      trace.putAttribute('screen', screenName);
      await trace.start();
      PerformanceManager.activeScreenTrace = trace;
      if (__DEV__)
        console.log('[PerfManager] screen trace started:', screenName);
    } catch (e) {
      if (__DEV__) console.warn('[PerfManager] startScreenTrace failed', e);
    }
  }

  /**
   * Creates and starts an HTTP metric for tracking API calls.
   * Automatically attaches the current userId as a custom attribute so
   * every trace is filterable by user in the Firebase console.
   */
  static async startHttpMetric(
    url: string,
    method: FirebasePerformanceTypes.HttpMethod
  ): Promise<FirebasePerformanceTypes.HttpMetric | null> {
    try {
      const metric = perf().newHttpMetric(url, method);
      if (PerformanceManager.userId) {
        metric.putAttribute('userId', PerformanceManager.userId);
      }
      await metric.start();
      if (__DEV__)
        console.log('[PerfManager] http metric started:', method, url);
      return metric;
    } catch (e) {
      if (__DEV__) console.warn('[PerfManager] startHttpMetric failed', e);
      return null;
    }
  }

  /**
   * Creates and starts a custom trace.
   * Automatically attaches the current userId as a custom attribute.
   */
  static async startTrace(
    identifier: string
  ): Promise<FirebasePerformanceTypes.Trace | null> {
    try {
      const trace = perf().newTrace(identifier);
      if (PerformanceManager.userId) {
        trace.putAttribute('userId', PerformanceManager.userId);
      }
      await trace.start();
      if (__DEV__) console.log('[PerfManager] trace started:', identifier);
      return trace;
    } catch (e) {
      if (__DEV__) console.warn('[PerfManager] startTrace failed', e);
      return null;
    }
  }
}

export default PerformanceManager;
