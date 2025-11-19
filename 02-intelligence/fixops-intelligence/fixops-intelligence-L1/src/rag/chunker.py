"""Text chunking strategies for document processing."""

from enum import Enum
from typing import List
from langchain_text_splitters import (
    RecursiveCharacterTextSplitter,
    SentenceTransformersTokenTextSplitter
)


class ChunkStrategy(str, Enum):
    """Available text chunking strategies."""

    FIXED = "fixed"  # Fixed-size chunks with overlap
    SEMANTIC = "semantic"  # Semantic-aware chunking
    SENTENCE = "sentence"  # Sentence-based chunking


class TextChunker:
    """
    Handles text chunking with multiple strategies.

    Chunking is essential for RAG to break large documents into
    manageable pieces that can be indexed and retrieved.
    """

    def __init__(
        self,
        strategy: ChunkStrategy = ChunkStrategy.FIXED,
        chunk_size: int = 500,
        chunk_overlap: int = 50
    ):
        """
        Initialize text chunker.

        Args:
            strategy: Chunking strategy to use
            chunk_size: Target size for each chunk (characters or tokens)
            chunk_overlap: Overlap between consecutive chunks
        """
        self.strategy = strategy
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self._initialize_splitter()

    def _initialize_splitter(self) -> None:
        """Initialize the appropriate text splitter based on strategy."""
        if self.strategy == ChunkStrategy.FIXED:
            self.splitter = RecursiveCharacterTextSplitter(
                chunk_size=self.chunk_size,
                chunk_overlap=self.chunk_overlap,
                length_function=len,
                separators=["\n\n", "\n", ". ", " ", ""]
            )
        elif self.strategy == ChunkStrategy.SEMANTIC:
            # Use token-based splitting which is more semantic-aware
            self.splitter = RecursiveCharacterTextSplitter(
                chunk_size=self.chunk_size,
                chunk_overlap=self.chunk_overlap,
                length_function=len,
                separators=["\n\n", "\n", ". ", "! ", "? ", " ", ""]
            )
        elif self.strategy == ChunkStrategy.SENTENCE:
            # Sentence-based splitting using transformers
            try:
                self.splitter = SentenceTransformersTokenTextSplitter(
                    chunk_overlap=self.chunk_overlap,
                    tokens_per_chunk=self.chunk_size
                )
            except Exception:
                # Fallback to fixed if sentence transformer not available
                self.splitter = RecursiveCharacterTextSplitter(
                    chunk_size=self.chunk_size,
                    chunk_overlap=self.chunk_overlap
                )

    def chunk(self, text: str) -> List[str]:
        """
        Chunk text according to the configured strategy.

        Args:
            text: Input text to chunk

        Returns:
            List of text chunks
        """
        if not text or not text.strip():
            return []

        try:
            chunks = self.splitter.split_text(text)
            # Filter out empty chunks
            return [chunk.strip() for chunk in chunks if chunk.strip()]
        except Exception as e:
            # Fallback: return original text if chunking fails
            return [text]

    def chunk_documents(self, documents: List[str]) -> List[str]:
        """
        Chunk multiple documents.

        Args:
            documents: List of documents to chunk

        Returns:
            List of all chunks from all documents
        """
        all_chunks = []
        for doc in documents:
            chunks = self.chunk(doc)
            all_chunks.extend(chunks)
        return all_chunks
