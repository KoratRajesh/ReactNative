import {
  context,
  diag,
  DiagLogLevel,
  metrics,
  trace,
  type Span,
} from '@opentelemetry/api';
import { logs, SeverityNumber } from '@opentelemetry/api-logs';
import {
  CompositePropagator,
  ExportResultCode,
  W3CBaggagePropagator,
  W3CTraceContextPropagator,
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
  type SpanProcessor,
} from '@opentelemetry/sdk-trace-base';
import { WebTracerProvider } from '@opentelemetry/sdk-trace-web';
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from '@opentelemetry/semantic-conventions';
import NetInfo from '@react-native-community/netinfo';
import { Platform } from 'react-native';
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

// ─── User identity ────────────────────────────────────────────────────────────

let currentUserId: string | null = null;

export const setOtelUserId = (userId: string | number) => {
  currentUserId = String(userId);
};

export const getOtelUserAttributes = (): Record<string, string> => {
  if (!currentUserId) return {};
  return { 'user.id': currentUserId };
};

// ─── UserSpanProcessor ───────────────────────────────────────────────────────
// Injects user.id into every span so traces are filterable by user.

class UserSpanProcessor implements SpanProcessor {
  onStart(span: Span): void {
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
    'device.model': DeviceInfo.getModel(),
    'device.brand': DeviceInfo.getBrand(),
    'device.type': DeviceInfo.getDeviceType(),
    'device.is_tablet': String(DeviceInfo.isTablet()),
    'app.version': DeviceInfo.getVersion(),
    'app.build': DeviceInfo.getBuildNumber(),
  })
);

// ─── Traces ───────────────────────────────────────────────────────────────────

const tracerProvider = new WebTracerProvider({
  resource,
  spanProcessors: [
    new UserSpanProcessor(),
    ...(__DEV__ ? [new BatchSpanProcessor(new ConsoleSpanExporter())] : []),
    new BatchSpanProcessor(
      new OTLPTraceExporter({
        url: `${OTEL_URL}/v1/traces`,
        headers: { 'Content-Type': 'application/json' },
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
      exporter: new OTLPMetricExporter({
        url: `${OTEL_URL}/v1/metrics`,
        headers: { 'Content-Type': 'application/json' },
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
      new OTLPLogExporter({
        url: `${OTEL_URL}/v1/logs`,
        headers: { 'Content-Type': 'application/json' },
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

  // Make this span the active context so child spans (API calls) attach to it
  context.with(trace.setSpan(context.active(), activeScreenSpan), () => {});
};

export const recordScreenDisappeared = (): void => {
  if (activeScreenSpan) {
    activeScreenSpan.setAttribute('screen.event', 'disappeared');
    activeScreenSpan.end();
    activeScreenSpan = null;
  }
};
export { SeverityNumber };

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
