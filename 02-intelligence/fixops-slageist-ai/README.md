# FixOpsSLAgeist AI Intelligence

AI intelligence modules providing RAG (Retrieval-Augmented Generation), vector storage, and model management capabilities for operational intelligence.

## Architecture

This module handles advanced AI functionalities:

- **rag/**: RAG engine for document indexing and context-aware retrieval
- **vector_stores/**: Vector database integrations (ChromaDB, Qdrant)
- **model_manager/**: Intelligent model selection and management

## Original Mapping

This module was originally derived from LangBot-master components:

- `pkg/rag/` → RAG implementation
- `pkg/vector/` → Vector store adapters
- Custom chunking and embedding logic

## Features

- ✅ Multi-strategy text chunking (fixed-size, semantic, sentence-based)
- ✅ Vector store abstraction supporting ChromaDB and Qdrant
- ✅ Async document indexing and retrieval
- ✅ Model selection strategies (round-robin, cost-optimized, health-based)
- ✅ Query-with-context pipeline for RAG workflows

## Quick Start

```python
from fixops_slageist_ai.rag.engine import RAGEngine
from fixops_slageist_ai.vector_stores.chroma_store import ChromaVectorStore

# Initialize vector store
vector_store = ChromaVectorStore(
    collection_name="my_knowledge_base",
    persist_directory="./chroma_data"
)

# Initialize RAG engine
rag_engine = RAGEngine(vector_store=vector_store)

# Index documents
documents = [
    "Python is a programming language.",
    "AsyncIO enables concurrent programming in Python.",
    "RAG combines retrieval with generation."
]
await rag_engine.index_documents(documents)

# Query with context
context = await rag_engine.query_with_context(
    query_text="What is RAG?",
    top_k=3
)
print(context)
```

## Installation

```bash
cd 02-intelligence/fixops-slageist-ai
pip install -e .

# With vector store backends
pip install -e ".[chroma,qdrant]"
```

## Testing

```bash
pytest tests/
pytest --cov=src --cov-report=html tests/
```

## Configuration

Example configuration for vector stores:

```yaml
vector_store:
  backend: chroma  # or 'qdrant'
  chroma:
    persist_directory: ./data/chroma
    collection_name: fixops_slageist_kb
  qdrant:
    url: http://localhost:6333
    collection_name: fixops_slageist_kb

rag:
  chunk_strategy: semantic  # or 'fixed', 'sentence'
  chunk_size: 500
  chunk_overlap: 50
  top_k: 5
```

## API Reference

### RAG Engine

```python
class RAGEngine:
    async def index_documents(
        self,
        documents: List[str],
        metadata: Optional[List[Dict]] = None
    ) -> int

    async def query(
        self,
        query_text: str,
        top_k: int = 5,
        filter_metadata: Optional[Dict] = None
    ) -> List[Dict]

    async def query_with_context(
        self,
        query_text: str,
        top_k: int = 5,
        context_template: Optional[str] = None
    ) -> str
```

### Vector Stores

```python
class BaseVectorStore(ABC):
    async def add_documents(
        self,
        texts: List[str],
        embeddings: List[List[float]],
        metadata: Optional[List[Dict]] = None
    ) -> List[str]

    async def search(
        self,
        query_embedding: List[float],
        top_k: int = 5,
        filter_metadata: Optional[Dict] = None
    ) -> List[Dict]
```

## Dependencies

- chromadb >= 0.4.24 (optional)
- qdrant-client >= 1.15.1 (optional)
- langchain >= 0.2.0
- langchain-text-splitters >= 0.0.1

## Integration

Used by:
- Platform applications - Main operational systems
- `03-ai-governance/prompt-governance` - For context enhancement

## License

AGPL-3.0
