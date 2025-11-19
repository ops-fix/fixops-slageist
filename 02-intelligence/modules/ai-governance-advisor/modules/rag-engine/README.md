# RAG Engine

**Sub-module of AI Governance Advisor**

Retrieval-Augmented Generation engine providing semantic search and knowledge retrieval for governance decisions.

## Overview

RAG Engine is a **sub-module** demonstrating Fractal Architecture principles. It follows the same unified skeleton as its parent module, showing that the architecture repeats at every level.

### Capabilities

- **Semantic Search** (`semantic-search:v1`): Vector-based similarity search
- **Knowledge Ingestion** (`knowledge-ingestion:v1`): Document processing and vectorization
- **Context Retrieval** (`context-retrieval:v1`): Relevant context extraction for LLM prompts

## Architecture

```
┌────────────────────────────────────────┐
│      AI Governance Advisor (Parent)   │
│  ┌──────────────────────────────────┐ │
│  │   RAG Engine (Sub-module)        │ │
│  │                                  │ │
│  │  ┌────────────┐  ┌────────────┐ │ │
│  │  │  Qdrant    │  │ PostgreSQL │ │ │
│  │  │ (Vectors)  │  │  (Meta)    │ │ │
│  │  └────────────┘  └────────────┘ │ │
│  │                                  │ │
│  │  Future Sub-modules:             │ │
│  │  - embedding-service             │ │
│  │  - reranking-engine              │ │
│  └──────────────────────────────────┘ │
└────────────────────────────────────────┘
```

## Fractal Architecture Compliance

This sub-module demonstrates the **fractal nature** of the architecture:

✅ **Same Skeleton**: Identical structure to parent module
  - module.yaml with metadata and capabilities
  - .module/ configuration directory
  - apps/ for applications
  - modules/ for sub-modules (infinite nesting)
  - L1-L5 capability levels
  - tests/ and docs/

✅ **Independent Deployability**: Can be deployed standalone or integrated

✅ **Infinite Nesting**: Can have its own sub-modules (e.g., embedding-service, reranking-engine)

✅ **Application Container**: Can host its own applications

## Directory Structure

```
rag-engine/
├── module.yaml              # Module metadata and capabilities
├── README.md               # This file
│
├── .module/                # Module configuration
│   ├── capabilities.yaml   # Capability declarations
│   ├── dependencies.yaml   # Dependency specifications
│   └── contracts/         # API contracts
│       └── api.yaml       # OpenAPI specification
│
├── apps/                   # Applications (future)
│   └── README.md
│
├── modules/                # Sub-modules (future)
│   ├── embedding-service/  # Could add sub-modules here
│   └── reranking-engine/
│
├── L1-standalone/          # Single-machine deployment
│   ├── docker-compose.yml
│   └── README.md
│
├── L2-integrated/          # Kubernetes deployment
│   └── deploy/
│
├── tests/                  # Tests
│   ├── unit/
│   └── integration/
│
└── docs/                   # Documentation
    └── architecture.md
```

## Current Status

**Status**: Skeleton created, implementation planned

This sub-module currently demonstrates the architectural skeleton. Full implementation would include:

- Vector embedding generation
- Semantic search algorithms
- Knowledge graph integration
- Document chunking strategies
- Embedding model management

## Integration with Parent

RAG Engine is consumed by the parent AI Governance Advisor module:

```yaml
# In parent's dependencies.yaml
module_dependencies:
  - name: "rag-engine"
    version: ">=1.0.0"
    required: true
    capabilities_used:
      - "semantic-search:v1"
      - "context-retrieval:v1"
```

## Future Enhancements

- **Sub-modules**:
  - `embedding-service`: Manages embedding models (OpenAI, Cohere, local)
  - `reranking-engine`: Re-ranks search results for relevance
  - `knowledge-graph`: Graph-based knowledge representation

- **Applications**:
  - `rag-cli`: Command-line tool for knowledge management
  - `knowledge-sync`: Syncs knowledge from external sources

## License

MIT License - Inherits from root project
