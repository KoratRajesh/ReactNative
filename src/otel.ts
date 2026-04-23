import {
  context,
  Context,
  diag,
  DiagLogLevel,
  metrics,
  ROOT_CONTEXT,
  SpanKind,
  SpanStatusCode,
  trace,
  type Span,
} from '@opentelemetry/api';
import { logs, SeverityNumber } from '@opentelemetry/api-logs';
import {
  CompositePropagator,
  ExportResultCode,
  W3CBaggagePropagator,
  W3CTraceContextPropagator,
  type ExportResult,
} from '@opentelemetry/core';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import {
  defaultResource,
  resourceFromAttributes,
} from '@opentelemetry/resources';
import {
  BatchLogRecordProcessor,
  ConsoleLogRecordExporter,
  LoggerProvider,
  SimpleLogRecordProcessor,
  type SdkLogRecord,
} from '@opentelemetry/sdk-logs';
import {
  MeterProvider,
  PeriodicExportingMetricReader,
  type PushMetricExporter,
  type ResourceMetrics,
} from '@opentelemetry/sdk-metrics';
import {
  BatchSpanProcessor,
  ConsoleSpanExporter,
  type ReadableSpan,
  type SpanProcessor,
} from '@opentelemetry/sdk-trace-base';
import { WebTracerProvider } from '@opentelemetry/sdk-trace-web';
import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from '@opentelemetry/semantic-conventions';
import NetInfo from '@react-native-community/netinfo';
import { primitiveStorage, StorageKeys } from '@storage';
import { AppState, Platform } from 'react-native';
import BackgroundTimer from 'react-native-background-timer';
import DeviceInfo from 'react-native-device-info';
import 'react-native-get-random-values';

// ─── Config ──────────────────────────────────────────────────────────────────

const OTEL_URL = 'https://otel.schmooze.tech';
const SERVICE_NAME = 'schmooze';
const SERVICE_VERSION = '1.0.0';
const METRIC_EXPORT_INTERVAL_MS = __DEV__ ? 10_000 : 60_000;

// ─── Diagnostic logger (dev only) ────────────────────────────────────────────
// DiagConsoleLogger uses console.debug which Hermes/Metro suppresses.

if (__DEV__) {
  diag.setLogger(
    {
      verbose: (msg: string, ...args: unknown[]) =>
        console.log('[OTel VERBOSE]', msg, args),
      debug: (msg: string, ...args: unknown[]) =>
        console.log('[OTel DEBUG]', msg, args),
      info: (msg: string, ...args: unknown[]) =>
        console.log('[OTel INFO]', msg, args),
      warn: (msg: string, ...args: unknown[]) =>
        console.warn('[OTel WARN]', msg, args),
      error: (msg: string, ...args: unknown[]) =>
        console.error('[OTel ERROR]', msg, args),
    },
    DiagLogLevel.DEBUG
  );
}

// ─── Session ID ───────────────────────────────────────────────────────────────
// Generated once per JS runtime — identifies a single app session across all signals.

const SESSION_ID = (() => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(
    16,
    20
  )}-${h.slice(20)}`;
})();

// ─── User identity ────────────────────────────────────────────────────────────

let currentUserId: string | null = null;

export const setOtelUserId = (userId: string | number) => {
  currentUserId = String(userId);
};

export const getOtelUserAttributes = (): Record<string, string> => {
  const base: Record<string, string> = { 'session.id': SESSION_ID };
  if (currentUserId) base['user.id'] = currentUserId;
  return base;
};

// ─── Dynamic OTLP auth headers ────────────────────────────────────────────────

// Mutable object whose reference is captured by wrapStaticHeadersInFunction.
// Updated just before each export call so sendWithHttp always spreads fresh values.
const _liveHeaders: Record<string, string> = {};

// Registered by ApiClient to expose whether a token rotation is in flight.
// otel.ts cannot import ApiClient (circular dep), so ApiClient calls this instead.
type RefreshGetter = () => Promise<unknown> | null;
let _refreshGetter: RefreshGetter | null = null;

export function registerOtelRefreshGetter(fn: RefreshGetter): void {
  _refreshGetter = fn;
}

async function resolveOtelHeaders(): Promise<void> {
  const pending = _refreshGetter?.();
  if (pending) await pending;
  const token = primitiveStorage.getString(StorageKeys.AuthToken);
  if (token) {
    _liveHeaders['authorization'] = token;
  } else {
    delete _liveHeaders['authorization'];
  }
}

// ─── UserSpanProcessor ───────────────────────────────────────────────────────
// Injects user.id into every span so traces are filterable by user.

class UserSpanProcessor implements SpanProcessor {
  onStart(span: Span): void {
    span.setAttribute('session.id', SESSION_ID);
    if (currentUserId) span.setAttribute('user.id', currentUserId);
  }
  onEnd(): void {}
  shutdown(): Promise<void> {
    return Promise.resolve();
  }
  forceFlush(): Promise<void> {
    return Promise.resolve();
  }
}

// ─── Resource ─────────────────────────────────────────────────────────────────
// Static device attributes attached to every signal (traces, metrics, logs).

const resource = defaultResource().merge(
  resourceFromAttributes({
    [ATTR_SERVICE_NAME]: SERVICE_NAME,
    [ATTR_SERVICE_VERSION]: SERVICE_VERSION,
    'deployment.environment.name': __DEV__ ? 'development' : 'production',
    'os.name': Platform.OS,
    'os.version': String(Platform.Version),
    'device.id': DeviceInfo.getUniqueIdSync(),
    'device.model': DeviceInfo.getModel(),
    'device.brand': DeviceInfo.getBrand(),
    'device.manufacturer': DeviceInfo.getManufacturerSync(),
    'device.type': DeviceInfo.getDeviceType(),
    'device.is_tablet': String(DeviceInfo.isTablet()),
    'device.system_name': DeviceInfo.getSystemName(),
    'app.bundle_id': DeviceInfo.getBundleId(),
    'app.version': DeviceInfo.getVersion(),
    'app.build': DeviceInfo.getBuildNumber(),
  })
);

// ─── Auth-aware exporter subclasses ──────────────────────────────────────────
// Each override awaits resolveOtelHeaders() so _liveHeaders is fresh before the
// transport reads it. Content-Type is injected by the exporter's requiredHeaders
// and is unaffected by _liveHeaders.

class AuthAwareOTLPTraceExporter extends OTLPTraceExporter {
  export(spans: ReadableSpan[], cb: (r: ExportResult) => void): void {
    resolveOtelHeaders().then(() => super.export(spans, cb));
  }
}

class AuthAwareOTLPLogExporter extends OTLPLogExporter {
  export(records: SdkLogRecord[], cb: (r: ExportResult) => void): void {
    resolveOtelHeaders().then(() => super.export(records, cb));
  }
}

class AuthAwareOTLPMetricExporter extends OTLPMetricExporter {
  export(metrics: ResourceMetrics, cb: (r: ExportResult) => void): void {
    resolveOtelHeaders().then(() => super.export(metrics, cb));
  }
}

// ─── Traces ───────────────────────────────────────────────────────────────────

const tracerProvider = new WebTracerProvider({
  resource,
  spanProcessors: [
    new UserSpanProcessor(),
    ...(__DEV__ ? [new BatchSpanProcessor(new ConsoleSpanExporter())] : []),
    new BatchSpanProcessor(
      new AuthAwareOTLPTraceExporter({
        url: `${OTEL_URL}/v1/traces`,
        headers: _liveHeaders,
      })
    ),
  ],
});

tracerProvider.register({
  propagator: new CompositePropagator({
    propagators: [new W3CBaggagePropagator(), new W3CTraceContextPropagator()],
  }),
});

// Auto-instrument fetch (React Native's fetch is a polyfill over XHR,
// so we instrument fetch only to avoid double spans).
registerInstrumentations({
  instrumentations: [
    new FetchInstrumentation({
      propagateTraceHeaderCorsUrls: /.*/,
      clearTimingResources: false,
      ignoreUrls: [OTEL_URL], // don't trace the OTel export calls themselves
    }),
  ],
});

// ─── Console metric exporter ─────────────────────────────────────────────────
// ConsoleMetricExporter uses console.dir which Hermes/Metro suppresses.

class HermesConsoleMetricExporter implements PushMetricExporter {
  export(
    metrics: ResourceMetrics,
    done: (result: { code: number }) => void
  ): void {
    for (const scopeMetrics of metrics.scopeMetrics) {
      for (const metric of scopeMetrics.metrics) {
        console.log(
          '[OTel METRIC]',
          metric.descriptor.name,
          JSON.stringify(metric.dataPoints)
        );
      }
    }
    done({ code: ExportResultCode.SUCCESS });
  }
  forceFlush(): Promise<void> {
    return Promise.resolve();
  }
  shutdown(): Promise<void> {
    return Promise.resolve();
  }
}

// ─── Metrics ──────────────────────────────────────────────────────────────────

const meterProvider = new MeterProvider({
  resource,
  readers: [
    ...(__DEV__
      ? [
          new PeriodicExportingMetricReader({
            exporter: new HermesConsoleMetricExporter(),
            exportIntervalMillis: METRIC_EXPORT_INTERVAL_MS,
          }),
        ]
      : []),
    new PeriodicExportingMetricReader({
      exporter: new AuthAwareOTLPMetricExporter({
        url: `${OTEL_URL}/v1/metrics`,
        headers: _liveHeaders,
      }),
      exportIntervalMillis: METRIC_EXPORT_INTERVAL_MS,
    }),
  ],
});

metrics.setGlobalMeterProvider(meterProvider);

// ─── Logs ─────────────────────────────────────────────────────────────────────

const loggerProvider = new LoggerProvider({
  resource,
  processors: [
    // SimpleLogRecordProcessor in dev so logs appear immediately (no batching delay)
    ...(__DEV__
      ? [new SimpleLogRecordProcessor(new ConsoleLogRecordExporter())]
      : []),
    new BatchLogRecordProcessor(
      new AuthAwareOTLPLogExporter({
        url: `${OTEL_URL}/v1/logs`,
        headers: _liveHeaders,
      })
    ),
  ],
});

logs.setGlobalLoggerProvider(loggerProvider);

// ─── Exports ──────────────────────────────────────────────────────────────────

export const meter = meterProvider.getMeter(
  'schmooze-js-meter',
  SERVICE_VERSION
);
export const tracer = tracerProvider.getTracer(
  'schmooze-js-tracer',
  SERVICE_VERSION
);
export const logger = logs.getLogger('schmooze-js-logger', SERVICE_VERSION);

// ─── Screen span tracking ─────────────────────────────────────────────────────
// Each screen gets a span: started on appear, ended on disappear.
// Duration = time spent on screen. API calls made on the screen become child spans.

let activeScreenSpan: Span | null = null;
let activeScreenContext: Context = ROOT_CONTEXT;

// Returns the context carrying the current screen span so API spans can attach as children.
export const getActiveScreenContext = (): Context => activeScreenContext;

export const recordScreenAppeared = (screenName: string): void => {
  // End the previous screen span if still open
  activeScreenSpan?.end();

  activeScreenSpan = tracer.startSpan(`screen.${screenName}`, {
    attributes: {
      'screen.name': screenName,
      'screen.event': 'appeared',
      ...getOtelUserAttributes(),
    },
  });

  // Store context so subsequent API calls can be attached as child spans
  activeScreenContext = trace.setSpan(context.active(), activeScreenSpan);
};

export const recordScreenDisappeared = (): void => {
  if (activeScreenSpan) {
    activeScreenSpan.setAttribute('screen.event', 'disappeared');
    activeScreenSpan.end();
    activeScreenSpan = null;
  }
};
export { loggerProvider, SeverityNumber, tracerProvider };

export const otelLog = (
  message: string,
  severity: SeverityNumber = SeverityNumber.INFO,
  attributes?: Record<string, string | number | boolean>
): void => {
  logger.emit({
    severityNumber: severity,
    severityText: SeverityNumber[severity],
    body: message,
    attributes: { ...getOtelUserAttributes(), ...attributes },
  });
};

// ─── Crash & ANR detection ────────────────────────────────────────────────────

function recordCrashEvent(
  error: unknown,
  opts: {
    logType: 'crash' | 'anr' | 'unhandled_rejection' | 'render_error';
    isFatal: boolean;
    severity: SeverityNumber;
    extra?: Record<string, string | number | boolean>;
  }
): void {
  const err = error instanceof Error ? error : new Error(String(error));
  const attrs: Record<string, string | number | boolean> = {
    ...getOtelUserAttributes(),
    [ATTR_EXCEPTION_TYPE]: err.name ?? 'Error',
    [ATTR_EXCEPTION_MESSAGE]: err.message ?? '',
    [ATTR_EXCEPTION_STACKTRACE]: err.stack ?? '',
    'exception.is_fatal': String(opts.isFatal),
    'log.type': opts.logType,
    ...opts.extra,
  };
  otelLog(`[${opts.logType}] ${err.message}`, opts.severity, attrs);
  const span = tracer.startSpan(`app.${opts.logType}`, {
    kind: SpanKind.INTERNAL,
    attributes: attrs,
  });
  span.recordException(err);
  span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
  span.end();
  console.log('>>recordCrashEvent', { error, opts });
  if (opts.isFatal) {
    loggerProvider.forceFlush().catch(() => {});
    tracerProvider.forceFlush().catch(() => {});
  }
}

interface ErrorUtils {
  getGlobalHandler(): (error: unknown, isFatal?: boolean) => void;
  setGlobalHandler(fn: (error: unknown, isFatal?: boolean) => void): void;
}

interface HermesInternalType {
  enablePromiseRejectionTracker?(opts: {
    allRejections: boolean;
    onUnhandled(id: number, rejection: unknown): void;
    onHandled(id: number): void;
  }): void;
}

interface GlobalWithExtras {
  ErrorUtils?: ErrorUtils;
  HermesInternal?: HermesInternalType;
}

export function registerCrashHandlers(): void {
  const g = global as unknown as GlobalWithExtras;
  const prev = g.ErrorUtils?.getGlobalHandler();
  g.ErrorUtils?.setGlobalHandler((error: unknown, isFatal?: boolean) => {
    try {
      recordCrashEvent(error, {
        logType: 'crash',
        isFatal: isFatal === true,
        severity: isFatal ? SeverityNumber.FATAL : SeverityNumber.ERROR,
      });
    } catch {
      /* never block the original handler */
    }
    prev?.(error, isFatal);
  });
}

const ANR_THRESHOLD_MS = 5_000;
const ANR_POLL_INTERVAL_MS = 1_000;
let _anrIntervalId: number | null = null;

export function startAnrWatchdog(): void {
  if (_anrIntervalId !== null) return;
  let lastTick = Date.now();
  _anrIntervalId = BackgroundTimer.setInterval(() => {
    const now = Date.now();
    const elapsed = now - lastTick;
    lastTick = now;
    if (elapsed > ANR_THRESHOLD_MS) {
      recordCrashEvent(new Error(`JS thread blocked for ${elapsed}ms`), {
        logType: 'anr',
        isFatal: false,
        severity: SeverityNumber.WARN,
        extra: {
          'anr.blocked_ms': String(elapsed),
          'anr.threshold_ms': String(ANR_THRESHOLD_MS),
        },
      });
    }
  }, ANR_POLL_INTERVAL_MS);
}

export function stopAnrWatchdog(): void {
  if (_anrIntervalId !== null) {
    BackgroundTimer.clearInterval(_anrIntervalId);
    _anrIntervalId = null;
  }
}

// ─── App lifecycle tracking ───────────────────────────────────────────────────

let _lifecycleBackgroundAt: number | null = null;

export function startAppLifecycleTracking(): () => void {
  const subscription = AppState.addEventListener('change', (nextState) => {
    if (nextState === 'background') {
      _lifecycleBackgroundAt = Date.now();
      const span = tracer.startSpan('app.lifecycle.background', {
        kind: SpanKind.INTERNAL,
        attributes: { 'app.state': 'background', ...getOtelUserAttributes() },
      });
      span.end();
      // Flush before the OS may suspend the JS thread
      tracerProvider.forceFlush().catch(() => {});
    } else if (nextState === 'active') {
      const attrs: Record<string, string | number> = {
        'app.state': 'foreground',
        ...getOtelUserAttributes(),
      };
      if (_lifecycleBackgroundAt !== null) {
        attrs['app.background_duration_ms'] =
          Date.now() - _lifecycleBackgroundAt;
        _lifecycleBackgroundAt = null;
      }
      const span = tracer.startSpan('app.lifecycle.active', {
        kind: SpanKind.INTERNAL,
        attributes: attrs,
      });
      span.end();
    }
  });

  return () => subscription.remove();
}

export function recordRenderError(error: Error, componentStack: string): void {
  recordCrashEvent(error, {
    logType: 'render_error',
    isFatal: false,
    severity: SeverityNumber.ERROR,
    extra: { 'react.component_stack': componentStack },
  });
}

// ─── Default metrics ──────────────────────────────────────────────────────────
// Observable gauges are polled automatically at each export tick — no setInterval needed.

const appStartTime = Date.now();

// process.uptime — OTel process metrics spec
meter
  .createObservableGauge('process.uptime', {
    description: 'Time the app has been running',
    unit: 's',
  })
  .addCallback((result) => {
    result.observe((Date.now() - appStartTime) / 1000, getOtelUserAttributes());
  });

// device.battery.level — polls battery at export time via DeviceInfo
const batteryLevelGauge = meter.createObservableGauge('device.battery.level', {
  description: 'Battery level as a ratio (0–1)',
  unit: '1',
});
const batteryChargingGauge = meter.createObservableGauge(
  'device.battery.charging',
  {
    description: '1 if charging, 0 if not',
    unit: '1',
  }
);

meter.addBatchObservableCallback(
  async (result) => {
    const [level, charging] = await Promise.all([
      DeviceInfo.getBatteryLevel(),
      DeviceInfo.isBatteryCharging(),
    ]);
    result.observe(batteryLevelGauge, level, getOtelUserAttributes());
    result.observe(
      batteryChargingGauge,
      charging ? 1 : 0,
      getOtelUserAttributes()
    );
  },
  [batteryLevelGauge, batteryChargingGauge]
);

// network.connection.type — OTel semantic convention attribute for network state
let networkType = 'unknown';
NetInfo.addEventListener((state) => {
  networkType = state.type;
});

meter
  .createObservableGauge('network.connection.type', {
    description:
      'Current network connection type encoded as 1 (active) with type as attribute',
    unit: '1',
  })
  .addCallback((result) => {
    result.observe(1, {
      ...getOtelUserAttributes(),
      'network.connection.type': networkType,
    });
  });

console.log('[OTel] SDK initialized — traces, metrics, and logs active');
