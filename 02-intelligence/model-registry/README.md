# Model Registry Module

## Overview
Centralized registry for AI/ML models with versioning, metadata tracking, and provenance.

## Purpose
- Store and version ML models (PyTorch, TensorFlow, ONNX, etc.)
- Track model metadata, metrics, and lineage
- Manage model lifecycle (staging → production)
- Provide model serving capabilities
- Ensure model security and attestation

## Prerequisites
- Object storage (S3, MinIO, or GCS)
- Model serving runtime (TorchServe, TensorFlow Serving, or Triton)
- MLflow tracking server

## Development
```bash
# Install dependencies
pip install -r requirements.txt

# Start local registry
python -m mlflow server --host 0.0.0.0 --port 8090

# Run tests
pytest tests/
```

## Register Model
```python
import mlflow

# Log model
with mlflow.start_run():
    mlflow.pytorch.log_model(model, "model")
    mlflow.log_metrics({"accuracy": 0.95})
```

## Governance Integration
- All models undergo security scanning before deployment
- Model provenance tracked via `07-security/attestation`
- Deployment controlled by `03-ai-governance/policy-evaluator`
