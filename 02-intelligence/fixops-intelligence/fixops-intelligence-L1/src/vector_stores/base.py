"""Base vector store interface."""

from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional


class BaseVectorStore(ABC):
    """
    Abstract base class for vector stores.

    All vector store implementations must implement this interface
    to ensure consistent behavior across different backends.
    """

    @abstractmethod
    async def add_documents(
        self,
        texts: List[str],
        metadata: Optional[List[Dict[str, Any]]] = None
    ) -> List[str]:
        """
        Add documents to the vector store.

        Args:
            texts: List of text documents
            metadata: Optional metadata for each document

        Returns:
            List of document IDs

        Raises:
            ValueError: If texts and metadata lengths don't match
        """
        pass

    @abstractmethod
    async def search(
        self,
        query_text: str,
        top_k: int = 5,
        filter_metadata: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Search for similar documents.

        Args:
            query_text: Query text
            top_k: Number of results to return
            filter_metadata: Optional metadata filters

        Returns:
            List of results with text, score, and metadata
        """
        pass

    @abstractmethod
    async def clear(self) -> None:
        """Clear all documents from the vector store."""
        pass

    @abstractmethod
    async def delete_documents(self, doc_ids: List[str]) -> None:
        """
        Delete specific documents by ID.

        Args:
            doc_ids: List of document IDs to delete
        """
        pass

    @abstractmethod
    async def get_document_count(self) -> int:
        """
        Get total number of documents in the store.

        Returns:
            Document count
        """
        pass
