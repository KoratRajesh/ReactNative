import { SpanKind, SpanStatusCode } from '@opentelemetry/api';
import { getOtelUserAttributes, tracer } from '../otel';
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

/**
 * Shape of the payload emitted by FrameMetricsModule.java every 5 seconds.
 *
 * totalFrames  — all frames rendered in the last collection window
 * slowFrames   — frames that took > 16 ms  (missed a 60 fps vsync)
 * frozenFrames — frames that took > 700 ms (visibly hung the UI; subset of slow)
 * p50/p95/p99  — frame duration percentiles across the window (in ms)
 * timestamp    — System.currentTimeMillis() at the moment of collection
 */
interface SlowFramePayload {
  totalFrames: number;
  slowFrames: number;
  frozenFrames: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  timestamp: number;
}

type Unsubscribe = () => void;

/**
 * Subscribes to the native FrameMetrics module and converts each batch
 * into an OTel span so frame jank is visible alongside API calls and
 * screen transitions in the same trace view.
 *
 * Android-only: FrameMetricsAggregator is an Android API. On iOS this
 * returns a no-op immediately.
 *
 * Returns an unsubscribe function — call it if you ever need to stop
 * tracking (e.g. in tests or a dev menu toggle).
 */
export function startFrameMetricsTracking(): Unsubscribe {
  // FrameMetricsAggregator is Android-only — bail out on iOS/web immediately.
  if (Platform.OS !== 'android') return () => {};

  const { FrameMetrics } = NativeModules;
  if (!FrameMetrics) {
    // Happens if the native build hasn't picked up FrameMetricsPackage yet
    // (e.g. running an old JS bundle against a stale native binary).
    console.warn('[FrameMetrics] Native module not available');
    return () => {};
  }

  // NativeEventEmitter wraps the RCTDeviceEventEmitter bridge so JS can
  // subscribe to events fired from the Java side via .emit("onSlowFrames", ...).
  const emitter = new NativeEventEmitter(FrameMetrics);

  const subscription = emitter.addListener(
    'onSlowFrames',
    (data: SlowFramePayload) => {
      const { totalFrames, slowFrames, frozenFrames, p50Ms, p95Ms, p99Ms } =
        data;

      // SpanKind.INTERNAL means this span represents work happening inside the
      // app itself — not an outbound RPC or a server-side operation.
      const span = tracer.startSpan('perf.frame_metrics', {
        kind: SpanKind.INTERNAL,
        attributes: {
          // Attach session.id / user.id so this span is filterable by user
          // in the same way API and screen spans are.
          ...getOtelUserAttributes(),

          // Raw counts from the 5-second collection window
          'perf.total_frames': totalFrames,
          'perf.slow_frames': slowFrames, // > 16 ms
          'perf.frozen_frames': frozenFrames, // > 700 ms

          // Rates let you compare across windows with different frame counts.
          // e.g. 10 slow frames out of 300 total = 0.033 (3.3 % slow rate).
          // toFixed(4) then unary + strips trailing zeros while keeping it a number.
          'perf.slow_frame_rate': +(slowFrames / totalFrames).toFixed(4),
          'perf.frozen_frame_rate': +(frozenFrames / totalFrames).toFixed(4),

          // Percentiles show the distribution shape, not just the average.
          // p50 = typical frame time, p95/p99 = tail latency (worst-case spikes).
          // A p50=14ms but p99=800ms means most frames are fine but rare jank is severe.
          'perf.frame_p50_ms': p50Ms,
          'perf.frame_p95_ms': p95Ms,
          'perf.frame_p99_ms': p99Ms,

          'os.name': 'android',
        },
      });

      // Mark the span as ERROR when frozen frames are present so they surface
      // in OTel dashboards that filter on span status (e.g. error rate alerts).
      // Slow-but-not-frozen spans are left as OK — worth tracking but not alerting.
      if (frozenFrames > 0) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: `${frozenFrames} frozen frame(s) detected`,
        });
      }

      // end() sets the span's end timestamp and hands it to the BatchSpanProcessor,
      // which will export it to the OTLP collector on the next flush cycle.
      span.end();
    }
  );

  // Return a cleanup function so callers can tear down the listener if needed.
  return () => subscription.remove();
}
