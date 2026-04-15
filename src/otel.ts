import { diag, DiagConsoleLogger, DiagLogLevel } from '@opentelemetry/api';
import 'react-native-get-random-values';
import { openTelemetrySDK } from 'react-native-open-telemetry';

// OpenTelemetry SDK
console.log("OTel: Loading SDK Configuration...");

// Enable diagnostic logging for internal OTel events (important for debugging!)
if (__DEV__) {
  diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.DEBUG);
}

// Configuration
const otelConfig = {
  url: 'https://my-collector.com:4317', // TODO: Replace with actual URL/endpoint
  name: 'schmooze',
  version: '1.0.0',
  environment: __DEV__ ? 'development' : 'production',
  debug: __DEV__,
};

// Start SDK
export const sdk = openTelemetrySDK(otelConfig);
console.log("OTel: SDK initialized successfully");

// get metrics meter
export const meter = sdk.metrics.getMeter('schmooze-js-meter', '1.0');

// Example counter metric
export const promoCounter = meter.createCounter('my-promo-counter', {
  description: 'A counter metric for my promo section',
});
