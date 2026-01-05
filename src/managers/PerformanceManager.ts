import type { FirebasePerformanceTypes } from '@react-native-firebase/perf';
import perf from '@react-native-firebase/perf';
import { Platform } from 'react-native';

class PerformanceManager {
  static userId = '';
  static deviceKey = '';
  static sessionId = '';

  /**
   * Set user identification for all traces and metrics
   * Should be called after user login
   */
  static setUserIdentification(userId: string, deviceKey: string) {
    this.userId = userId;
    this.deviceKey = deviceKey;
  }

  /**
   * Set session ID for tracking
   */
  static setSessionId(sessionId: string) {
    this.sessionId = sessionId;
  }

  /**
   * Create a new trace with automatic user attribution
   * Only works on Android for now
   */
  static async createTrace(
    traceName: string
  ): Promise<FirebasePerformanceTypes.Trace | null> {
    if (Platform.OS !== 'android') {
      return null;
    }

    try {
      const trace = perf().newTrace(traceName);

      // Add user attribution
      if (this.userId) {
        trace.putAttribute('user_id', this.userId);
      }

      if (this.deviceKey) {
        trace.putAttribute('device_key', this.deviceKey);
      }

      if (this.sessionId) {
        trace.putAttribute('session_id', this.sessionId);
      }

      return trace;
    } catch (error) {
      console.error('Failed to create trace:', error);
      return null;
    }
  }

  /**
   * Add custom attributes to HTTP metrics
   * Called by axios interceptor
   */
  static getHttpMetricAttributes(): Record<string, string> {
    const attributes: Record<string, string> = {};

    if (this.userId) {
      attributes.user_id = this.userId;
    }

    if (this.deviceKey) {
      attributes.device_key = this.deviceKey;
    }

    if (this.sessionId) {
      attributes.session_id = this.sessionId;
    }

    return attributes;
  }

  /**
   * Track custom metric
   */
  static async trackCustomMetric(
    metricName: string,
    value: number,
    attributes?: Record<string, string>
  ) {
    if (Platform.OS !== 'android') {
      return;
    }

    try {
      const trace = await this.createTrace(metricName);
      if (trace) {
        // Add custom attributes
        if (attributes) {
          Object.entries(attributes).forEach(([key, val]) => {
            trace.putAttribute(key, val);
          });
        }

        trace.putMetric(metricName, value);
        await trace.start();
        await trace.stop();
      }
    } catch (error) {
      console.error('Failed to track custom metric:', error);
    }
  }
}

export default PerformanceManager;
