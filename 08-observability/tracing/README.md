# Tracing Module

## Overview
The Tracing module provides distributed tracing capabilities using OpenTelemetry, Jaeger, and Tempo for tracking requests across the AI governance platform's microservices.

## Purpose
- Track requests across distributed services
- Analyze performance bottlenecks
- Visualize service dependencies
- Monitor latency and errors
- Enable root cause analysis
- Support OpenTelemetry standards

## Prerequisites
- Kubernetes cluster
- Jaeger or Tempo backend
- OpenTelemetry Collector
- Storage backend (Elasticsearch, S3, etc.)
- Grafana for visualization (Tempo)

## Development

### Local Development
```bash
# Deploy Jaeger all-in-one
kubectl apply -f https://raw.githubusercontent.com/jaegertracing/jaeger-operator/main/examples/simplest.yaml

# Deploy Tempo
helm repo add grafana https://grafana.github.io/helm-charts
helm install tempo grafana/tempo

# Deploy OpenTelemetry Collector
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm install otel-collector open-telemetry/opentelemetry-collector
```

### Testing
```bash
# Send test trace
curl -X POST http://localhost:4318/v1/traces \
  -H "Content-Type: application/json" \
  -d @test-trace.json

# Query traces
curl http://localhost:16686/api/traces?service=platform-api
```

## Deployment

### Jaeger Deployment
```yaml
# jaeger-values.yaml
apiVersion: jaegertracing.io/v1
kind: Jaeger
metadata:
  name: jaeger
spec:
  strategy: production
  storage:
    type: elasticsearch
    options:
      es:
        server-urls: http://elasticsearch:9200
        index-prefix: jaeger
    elasticsearch:
      nodeCount: 3
      resources:
        requests:
          cpu: 1
          memory: 2Gi
        limits:
          memory: 4Gi
  ingress:
    enabled: true
    hosts:
      - jaeger.ai-governance.io
```

### Tempo Deployment
```yaml
# tempo-values.yaml
tempo:
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
  storage:
    trace:
      backend: s3
      s3:
        bucket: tempo-traces
        endpoint: s3.amazonaws.com
  retention: 720h  # 30 days

grafana:
  enabled: true
  datasources:
    - name: Tempo
      type: tempo
      url: http://tempo:3100
```

### OpenTelemetry Collector
```yaml
# otel-collector-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-collector-config
data:
  otel-collector-config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    
    processors:
      batch:
        timeout: 10s
        send_batch_size: 1024
      
      resource:
        attributes:
          - key: service.namespace
            value: ai-governance
            action: upsert
      
      tail_sampling:
        policies:
          - name: errors-policy
            type: status_code
            status_code:
              status_codes: [ERROR]
          - name: slow-traces
            type: latency
            latency:
              threshold_ms: 1000
          - name: sample-policy
            type: probabilistic
            probabilistic:
              sampling_percentage: 10
    
    exporters:
      jaeger:
        endpoint: jaeger-collector:14250
        tls:
          insecure: true
      
      otlp/tempo:
        endpoint: tempo:4317
        tls:
          insecure: true
      
      logging:
        loglevel: debug
    
    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [batch, resource, tail_sampling]
          exporters: [jaeger, otlp/tempo, logging]
```

## Application Instrumentation

### Python with OpenTelemetry
```python
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.instrumentation.flask import FlaskInstrumentor

# Configure tracer
trace.set_tracer_provider(TracerProvider())
tracer = trace.get_tracer(__name__)

# Configure exporter
otlp_exporter = OTLPSpanExporter(
    endpoint="http://otel-collector:4317",
    insecure=True
)
span_processor = BatchSpanProcessor(otlp_exporter)
trace.get_tracer_provider().add_span_processor(span_processor)

# Instrument Flask
app = Flask(__name__)
FlaskInstrumentor().instrument_app(app)

# Manual instrumentation
@app.route("/api/models/<model_id>")
def get_model(model_id):
    with tracer.start_as_current_span("get_model") as span:
        span.set_attribute("model.id", model_id)
        
        # Business logic
        model = fetch_model(model_id)
        
        span.set_attribute("model.version", model.version)
        return jsonify(model)
```

### Node.js with OpenTelemetry
```javascript
const { NodeTracerProvider } = require('@opentelemetry/sdk-trace-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-grpc');
const { BatchSpanProcessor } = require('@opentelemetry/sdk-trace-base');
const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');

// Configure provider
const provider = new NodeTracerProvider();

// Configure exporter
const exporter = new OTLPTraceExporter({
  url: 'http://otel-collector:4317',
});

provider.addSpanProcessor(new BatchSpanProcessor(exporter));
provider.register();

// Auto-instrumentation
const { registerInstrumentations } = require('@opentelemetry/instrumentation');
registerInstrumentations({
  instrumentations: [
    new HttpInstrumentation(),
    new ExpressInstrumentation(),
  ],
});

// Manual spans
const tracer = provider.getTracer('platform-api');

app.get('/api/models/:id', async (req, res) => {
  const span = tracer.startSpan('get_model');
  span.setAttribute('model.id', req.params.id);
  
  try {
    const model = await fetchModel(req.params.id);
    span.setAttribute('model.version', model.version);
    res.json(model);
  } finally {
    span.end();
  }
});
```

### Go with OpenTelemetry
```go
package main

import (
    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc"
    "go.opentelemetry.io/otel/sdk/trace"
)

func initTracer() {
    exporter, _ := otlptracegrpc.New(
        context.Background(),
        otlptracegrpc.WithEndpoint("otel-collector:4317"),
        otlptracegrpc.WithInsecure(),
    )
    
    tp := trace.NewTracerProvider(
        trace.WithBatcher(exporter),
        trace.WithResource(resource.NewWithAttributes(
            semconv.SchemaURL,
            semconv.ServiceNameKey.String("platform-api"),
        )),
    )
    
    otel.SetTracerProvider(tp)
}

func getModel(w http.ResponseWriter, r *http.Request) {
    ctx := r.Context()
    tracer := otel.Tracer("platform-api")
    
    ctx, span := tracer.Start(ctx, "get_model")
    defer span.End()
    
    modelID := mux.Vars(r)["id"]
    span.SetAttributes(attribute.String("model.id", modelID))
    
    model := fetchModel(ctx, modelID)
    span.SetAttributes(attribute.String("model.version", model.Version))
    
    json.NewEncoder(w).Encode(model)
}
```

## Trace Analysis

### Query Traces in Jaeger
```bash
# Search by service
http://jaeger.ai-governance.io/search?service=platform-api

# Search by operation
http://jaeger.ai-governance.io/search?service=platform-api&operation=get_model

# Search by tags
http://jaeger.ai-governance.io/search?service=platform-api&tags={"model.id":"fraud-detection"}

# Search by duration
http://jaeger.ai-governance.io/search?service=platform-api&minDuration=1s
```

### TraceQL Queries (Tempo)
```bash
# Find slow traces
{duration > 1s}

# Find errors
{status = error}

# Find specific service
{service.name = "platform-api"}

# Complex query
{service.name = "platform-api" && duration > 500ms && status = error}

# Aggregate
{} | rate() by (service.name)
```

## Sampling Strategies

### Probabilistic Sampling
```yaml
processors:
  probabilistic_sampler:
    sampling_percentage: 10  # Sample 10% of traces
```

### Tail-based Sampling
```yaml
processors:
  tail_sampling:
    policies:
      - name: error-traces
        type: status_code
        status_code:
          status_codes: [ERROR]
      - name: slow-traces
        type: latency
        latency:
          threshold_ms: 1000
      - name: probabilistic
        type: probabilistic
        probabilistic:
          sampling_percentage: 5
```

## Service Mesh Integration

### Istio with Tracing
```yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  meshConfig:
    defaultConfig:
      tracing:
        zipkin:
          address: jaeger-collector.observability:9411
    enableTracing: true
    sampling: 10.0
```

## Governance Integration
This module integrates with the AI governance framework:
- Uses telemetry from `08-observability/telemetry`
- Tracks events from `01-core/eventing`
- Monitors API calls to `04-platform/platform-apis`
- Visualized in Grafana dashboards
