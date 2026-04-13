/* eslint-disable */
import perf, { FirebasePerformanceTypes } from '@react-native-firebase/perf';

class PerformanceManager {
  private static userId: string = '';
  /**
   * Call once at app startup (before any network requests).
   * Disables the Gradle plugin's automatic OkHttp + screen instrumentation
   * so native Activity names (MainActivity) don't pollute the traces.
   * JS screen names are tracked manually via newScreenTrace in DeepLinking.tsx.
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
      // Firebase masks event_name in BQ (e.g. host/**). Store the full URL
      // as a custom attribute so it's queryable via custom_attributes in BQ.
      try {
        const parsed = new URL(url);
        metric.putAttribute('path', parsed.pathname.slice(0, 100));
      } catch {}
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
    identifier: string,
    metrics?: Record<string, number>
  ): Promise<FirebasePerformanceTypes.Trace | null> {
    try {
      const trace = perf().newTrace(identifier);
      if (PerformanceManager.userId) {
        trace.putAttribute('userId', PerformanceManager.userId);
      }
      await trace.start();
      // Apply initial metrics so every trace produces a TRACE_METRIC event in BQ.
      if (metrics) {
        Object.entries(metrics).forEach(([name, value]) => {
          trace.putMetric(name, value);
        });
      }
      if (__DEV__) console.log('[PerfManager] trace started:', identifier);
      return trace;
    } catch (e) {
      if (__DEV__) console.warn('[PerfManager] startTrace failed', e);
      return null;
    }
  }

  /**
   * Adds a TRACE_METRIC to an active trace.
   * In BigQuery: event_type=TRACE_METRIC, event_name=metricName,
   * parent_trace_name=the trace's identifier.
   *
   * @param trace  The active trace returned by startTrace()
   * @param metricName  The metric name (event_name in BQ)
   * @param value  The metric value (integer)
   */
  static putMetric(
    trace: FirebasePerformanceTypes.Trace,
    metricName: string,
    value: number
  ): void {
    try {
      trace.putMetric(metricName, value);
      if (__DEV__)
        console.log(`[PerfManager] metric set: ${metricName}=${value}`);
    } catch (e) {
      if (__DEV__) console.warn('[PerfManager] putMetric failed', e);
    }
  }

  /**
   * Increments a TRACE_METRIC on an active trace by a given amount (default 1).
   * In BigQuery: event_type=TRACE_METRIC, event_name=metricName,
   * parent_trace_name=the trace's identifier.
   */
  static incrementMetric(
    trace: FirebasePerformanceTypes.Trace,
    metricName: string,
    incrementBy: number = 1
  ): void {
    try {
      trace.incrementMetric(metricName, incrementBy);
      if (__DEV__)
        console.log(
          `[PerfManager] metric incremented: ${metricName} +${incrementBy}`
        );
    } catch (e) {
      if (__DEV__) console.warn('[PerfManager] incrementMetric failed', e);
    }
  }
}

export default PerformanceManager;
