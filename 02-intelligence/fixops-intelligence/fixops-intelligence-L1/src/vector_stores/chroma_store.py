"""ChromaDB vector store implementation."""

import asyncio
import uuid
from typing import List, Dict, Any, Optional
try:
    import chromadb
    from chromadb.config import Settings
except ImportError:
    chromadb = None

from .base import BaseVectorStore


class ChromaVectorStore(BaseVectorStore):
    """
    ChromaDB vector store implementation.

    ChromaDB is a fast, embedded vector database designed for AI applications.
    """

    def __init__(
        self,
        collection_name: str = "fixops_slageist_documents",
        persist_directory: Optional[str] = None
    ):
        """
        Initialize ChromaDB vector store.

        Args:
            collection_name: Name of the collection
            persist_directory: Directory for persistent storage (None for in-memory)

        Raises:
            ImportError: If chromadb is not installed
        """
        if chromadb is None:
            raise ImportError(
                "chromadb is not installed. Install with: pip install chromadb"
            )

        self.collection_name = collection_name

        # Initialize client
        if persist_directory:
            self.client = chromadb.PersistentClient(
                path=persist_directory,
                settings=Settings(anonymized_telemetry=False)
            )
        else:
            self.client = chromadb.Client(
                settings=Settings(anonymized_telemetry=False)
            )

        # Get or create collection
        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"}
        )

    async def add_documents(
        self,
        texts: List[str],
        metadata: Optional[List[Dict[str, Any]]] = None
    ) -> List[str]:
        """Add documents to ChromaDB."""
        if not texts:
            return []

        if metadata and len(metadata) != len(texts):
            raise ValueError("Metadata length must match texts length")

        # Generate IDs
        doc_ids = [str(uuid.uuid4()) for _ in texts]

        # ChromaDB operations are blocking, run in executor
        loop = asyncio.get_event_loop()

        def _add():
            self.collection.add(
                ids=doc_ids,
                documents=texts,
                metadatas=metadata if metadata else None
            )

        await loop.run_in_executor(None, _add)

        return doc_ids

    async def search(
        self,
        query_text: str,
        top_k: int = 5,
        filter_metadata: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """Search ChromaDB for similar documents."""
        loop = asyncio.get_event_loop()

        def _search():
            return self.collection.query(
                query_texts=[query_text],
                n_results=top_k,
                where=filter_metadata if filter_metadata else None
            )

        results = await loop.run_in_executor(None, _search)

        # Format results
        formatted_results = []
        if results and results['documents'] and results['documents'][0]:
            for i, doc in enumerate(results['documents'][0]):
                result = {
                    "text": doc,
                    "score": 1.0 - results['distances'][0][i] if results['distances'] else 1.0,
                    "id": results['ids'][0][i] if results['ids'] else None,
                    "metadata": results['metadatas'][0][i] if results['metadatas'] and results['metadatas'][0] else {}
                }
                formatted_results.append(result)

        return formatted_results

    async def clear(self) -> None:
        """Clear all documents from the collection."""
        loop = asyncio.get_event_loop()

        def _clear():
            # Delete and recreate collection
            self.client.delete_collection(name=self.collection_name)
            self.collection = self.client.create_collection(
                name=self.collection_name,
                metadata={"hnsw:space": "cosine"}
            )

        await loop.run_in_executor(None, _clear)

    async def delete_documents(self, doc_ids: List[str]) -> None:
        """Delete specific documents by ID."""
        if not doc_ids:
            return

        loop = asyncio.get_event_loop()

        def _delete():
            self.collection.delete(ids=doc_ids)

        await loop.run_in_executor(None, _delete)

    async def get_document_count(self) -> int:
        """Get total number of documents in the collection."""
        loop = asyncio.get_event_loop()

        def _count():
            return self.collection.count()

        return await loop.run_in_executor(None, _count)
