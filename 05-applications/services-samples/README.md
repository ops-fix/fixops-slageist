# Services Samples Module

## Overview
The Services Samples module provides reference implementations and example microservices demonstrating best practices for building AI governance-integrated applications.

## Purpose
- Demonstrate governance integration patterns
- Provide working code examples
- Show microservices best practices
- Illustrate event-driven architectures
- Enable rapid prototyping and learning

## Prerequisites
- Docker and Docker Compose
- Language-specific runtimes (Python, Node.js, Go, Java)
- Access to platform APIs
- Basic understanding of microservices

## Development

### Local Development
```bash
# Run all samples with Docker Compose
docker-compose up

# Run specific sample
cd samples/python-ml-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

### Testing
```bash
# Test all samples
make test-all

# Test specific sample
cd samples/nodejs-event-processor
npm test
```

## Available Samples

### Python ML Inference Service
Demonstrates model serving with governance integration.

```python
# samples/python-ml-service/main.py
from fastapi import FastAPI
from governance_client import GovernanceClient

app = FastAPI()
governance = GovernanceClient()

@app.post("/predict")
async def predict(data: dict):
    # Check governance policies
    await governance.validate_request(data)
    
    # Make prediction
    result = model.predict(data)
    
    # Log for audit
    await governance.log_prediction(result)
    
    return result
```

### Node.js Event Processor
Shows event-driven architecture with governance events.

```javascript
// samples/nodejs-event-processor/index.js
const { EventClient } = require('@ai-governance/events');

const client = new EventClient();

client.subscribe('model.deployed', async (event) => {
  console.log('Model deployed:', event.data);
  
  // Run compliance checks
  await runComplianceChecks(event.data.modelId);
  
  // Emit audit event
  await client.publish('audit.compliance.checked', {
    modelId: event.data.modelId,
    status: 'passed'
  });
});
```

### Go Batch Processing Service
Demonstrates batch job patterns with governance logging.

```go
// samples/go-batch-processor/main.go
package main

import (
    "github.com/ai-governance/sdk-go"
)

func main() {
    client := governance.NewClient()
    
    // Process batch with governance
    for _, item := range items {
        if err := client.ValidateData(item); err != nil {
            client.LogViolation(item, err)
            continue
        }
        
        processItem(item)
        client.LogProcessed(item)
    }
}
```

### Java REST Service
Shows REST API implementation with governance middleware.

```java
// samples/java-rest-service/src/main/java/Controller.java
@RestController
@RequestMapping("/api")
public class ModelController {
    
    @Autowired
    private GovernanceService governance;
    
    @PostMapping("/models/{id}/deploy")
    @GovernanceRequired(policy = "deployment-policy")
    public ResponseEntity<Model> deploy(@PathVariable String id) {
        governance.checkCompliance(id);
        Model model = modelService.deploy(id);
        governance.logDeployment(model);
        return ResponseEntity.ok(model);
    }
}
```

## Sample Categories

### 1. Microservices Examples
- REST API service with governance
- gRPC service with policy enforcement
- GraphQL service with audit logging

### 2. Event-Driven Examples
- Event publisher/subscriber
- Event sourcing pattern
- CQRS with governance

### 3. Batch Processing Examples
- ETL pipeline with compliance
- Data processing with validation
- Scheduled job with governance

### 4. ML Inference Examples
- Model serving with monitoring
- Batch inference with logging
- Real-time prediction with governance

## Running Samples

### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'
services:
  python-ml-service:
    build: ./samples/python-ml-service
    ports:
      - "8001:8000"
    environment:
      - GOVERNANCE_API_URL=http://platform-api:8443
  
  nodejs-event-processor:
    build: ./samples/nodejs-event-processor
    environment:
      - EVENT_BUS_URL=kafka:9092
```

### Individual Samples
```bash
# Python sample
cd samples/python-ml-service
pip install -r requirements.txt
python main.py

# Node.js sample
cd samples/nodejs-event-processor
npm install
npm start

# Go sample
cd samples/go-batch-processor
go mod download
go run main.go

# Java sample
cd samples/java-rest-service
./mvnw spring-boot:run
```

## Best Practices Demonstrated
- Governance client integration
- Event publishing and subscription
- Audit logging
- Error handling
- Configuration management
- Testing strategies
- Docker containerization

## Governance Integration
This module integrates with the AI governance framework:
- Uses event patterns from `01-core/eventing`
- Calls `04-platform/platform-apis`
- Uses shared libraries from `10-shared/libs`
- References `11-examples/quickstarts` for tutorials
