import { logger } from '@axiom/utils';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
import { Resource } from '@opentelemetry/resources';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_NAMESPACE } from '@opentelemetry/semantic-conventions';

export const prometheusExporter = new PrometheusExporter({ port: 9464 });

const sdk = new NodeSDK({
  resource: new Resource({
    [ATTR_SERVICE_NAME]: 'control-plane',
    [ATTR_SERVICE_NAMESPACE]: 'axiom',
  }),
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-pg': {
        enhancedDatabaseReporting: true,
      },
      '@opentelemetry/instrumentation-ioredis': {},
    }),
  ],
  // @ts-expect-error: PrometheusExporter has a private _shutdown type mismatch with MetricReader due to an upstream OTel bug
  metricReader: prometheusExporter,
});

sdk.start();

['SIGTERM', 'SIGINT'].forEach((signal) => {
  process.on(signal, () => {
    sdk
      .shutdown()
      .then(() => logger.info(`Tracing terminated (${signal})`))
      .catch((error) => logger.error('Error terminating tracing', error))
      .finally(() => process.exit(0));
  });
});
