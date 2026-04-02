/* eslint-disable */
import perf, { FirebasePerformanceTypes } from '@react-native-firebase/perf';

class PerformanceManager {
  private static userId: string = '';

  /**
   * Call once at app startup (before any network requests).
   * Disables the Gradle plugin's automatic OkHttp instrumentation so we
   * don't double-count requests that are already tracked manually in ApiClient.
   */
  static initialize() {
    try {
      perf().dataCollectionEnabled = true;
      perf().instrumentationEnabled = false; // disable auto OkHttp instrumentation
    } catch {}
  }

  static setUserId(userId: string) {
    PerformanceManager.userId = userId;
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
      return metric;
    } catch {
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
      return trace;
    } catch {
      return null;
    }
  }
}

export default PerformanceManager;
