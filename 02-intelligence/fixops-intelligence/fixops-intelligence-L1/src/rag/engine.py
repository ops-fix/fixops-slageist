"""RAG engine for document indexing and retrieval."""

import asyncio
from typing import List, Dict, Any, Optional
from .chunker import TextChunker, ChunkStrategy
from ..vector_stores.base import BaseVectorStore


class RAGEngine:
    """
    RAG (Retrieval-Augmented Generation) engine.

    Combines document retrieval with context generation for
    enhanced AI responses.
    """

    def __init__(
        self,
        vector_store: BaseVectorStore,
        chunker: Optional[TextChunker] = None,
        embedding_function: Optional[Any] = None
    ):
        """
        Initialize RAG engine.

        Args:
            vector_store: Vector store for document storage/retrieval
            chunker: Text chunker (creates default if None)
            embedding_function: Custom embedding function (uses vector store's if None)
        """
        self.vector_store = vector_store
        self.chunker = chunker or TextChunker(
            strategy=ChunkStrategy.SEMANTIC,
            chunk_size=500,
            chunk_overlap=50
        )
        self.embedding_function = embedding_function

    async def index_documents(
        self,
        documents: List[str],
        metadata: Optional[List[Dict[str, Any]]] = None
    ) -> int:
        """
        Index documents into the vector store.

        Args:
            documents: List of documents to index
            metadata: Optional metadata for each document

        Returns:
            Number of chunks indexed

        Raises:
            ValueError: If documents and metadata lengths don't match
        """
        if not documents:
            return 0

        if metadata and len(metadata) != len(documents):
            raise ValueError("Metadata length must match documents length")

        # Chunk all documents
        all_chunks = []
        all_metadata = []

        for i, doc in enumerate(documents):
            chunks = self.chunker.chunk(doc)
            all_chunks.extend(chunks)

            # Replicate metadata for each chunk
            if metadata:
                doc_metadata = metadata[i]
                for chunk_idx, chunk in enumerate(chunks):
                    chunk_metadata = {
                        **doc_metadata,
                        "chunk_index": chunk_idx,
                        "total_chunks": len(chunks),
                        "source_document": i
                    }
                    all_metadata.append(chunk_metadata)
            else:
                for chunk_idx in range(len(chunks)):
                    all_metadata.append({
                        "chunk_index": chunk_idx,
                        "source_document": i
                    })

        # Generate embeddings (vector store handles this)
        # Add to vector store
        doc_ids = await self.vector_store.add_documents(
            texts=all_chunks,
            metadata=all_metadata if all_metadata else None
        )

        return len(doc_ids)

    async def query(
        self,
        query_text: str,
        top_k: int = 5,
        filter_metadata: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Query the RAG engine for relevant documents.

        Args:
            query_text: Query text
            top_k: Number of results to return
            filter_metadata: Optional metadata filters

        Returns:
            List of relevant documents with scores and metadata
        """
        results = await self.vector_store.search(
            query_text=query_text,
            top_k=top_k,
            filter_metadata=filter_metadata
        )

        return results

    async def query_with_context(
        self,
        query_text: str,
        top_k: int = 5,
        context_template: Optional[str] = None
    ) -> str:
        """
        Query and generate a context string for RAG.

        Args:
            query_text: Query text
            top_k: Number of context documents to retrieve
            context_template: Template for context formatting

        Returns:
            Formatted context string ready for LLM input
        """
        results = await self.query(query_text, top_k=top_k)

        if not results:
            return ""

        # Default template
        if context_template is None:
            context_template = (
                "Here is relevant context information:\n\n"
                "{context}\n\n"
                "Based on the above context, please answer: {query}"
            )

        # Build context from results
        context_parts = []
        for i, result in enumerate(results, 1):
            text = result.get("text", "")
            score = result.get("score", 0.0)
            context_parts.append(f"[{i}] (relevance: {score:.2f})\n{text}")

        context = "\n\n".join(context_parts)

        # Format with template
        return context_template.format(context=context, query=query_text)

    async def clear(self) -> None:
        """Clear all indexed documents from the vector store."""
        await self.vector_store.clear()
