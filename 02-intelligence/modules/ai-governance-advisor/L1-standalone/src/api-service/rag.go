package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
)

type RAGEngine struct {
	DB        *sql.DB
	QdrantURL string
}

func NewRAGEngine(db *sql.DB, qdrantURL string) *RAGEngine {
	return &RAGEngine{
		DB:        db,
		QdrantURL: qdrantURL,
	}
}

// RetrieveRelevantKnowledge retrieves relevant knowledge from the knowledge base
func (rag *RAGEngine) RetrieveRelevantKnowledge(ctx context.Context, contextInfo ContextInfo) ([]KnowledgeEntry, error) {
	// For L1-standalone, we use simple text search
	// In production, this would use vector similarity search with Qdrant

	query := fmt.Sprintf("%s %s", contextInfo.EventType, contextInfo.Repository)

	rows, err := rag.DB.QueryContext(ctx, `
		SELECT id, title, content, summary, category, tags, source
		FROM knowledge_base
		WHERE content_tsv @@ plainto_tsquery('english', $1)
		   OR category = $2
		ORDER BY ts_rank(content_tsv, plainto_tsquery('english', $1)) DESC
		LIMIT 5
	`, query, getCategory(contextInfo.EventType))

	if err != nil {
		return nil, fmt.Errorf("knowledge retrieval failed: %w", err)
	}
	defer rows.Close()

	var entries []KnowledgeEntry
	for rows.Next() {
		var entry KnowledgeEntry
		err := rows.Scan(
			&entry.ID,
			&entry.Title,
			&entry.Content,
			&entry.Summary,
			&entry.Category,
			&entry.Tags,
			&entry.Source,
		)
		if err != nil {
			log.Printf("Row scan error: %v", err)
			continue
		}
		entries = append(entries, entry)
	}

	return entries, nil
}

// AddKnowledge adds new knowledge to the knowledge base
func (rag *RAGEngine) AddKnowledge(ctx context.Context, entry KnowledgeEntry) error {
	_, err := rag.DB.ExecContext(ctx, `
		INSERT INTO knowledge_base (title, content, summary, category, tags, source)
		VALUES ($1, $2, $3, $4, $5, $6)
	`, entry.Title, entry.Content, entry.Summary, entry.Category, entry.Tags, entry.Source)

	return err
}

// SearchKnowledge performs full-text search
func (rag *RAGEngine) SearchKnowledge(ctx context.Context, searchQuery string, limit int) ([]KnowledgeEntry, error) {
	rows, err := rag.DB.QueryContext(ctx, `
		SELECT id, title, content, summary, category, tags, source
		FROM knowledge_base
		WHERE content_tsv @@ plainto_tsquery('english', $1)
		ORDER BY ts_rank(content_tsv, plainto_tsquery('english', $1)) DESC
		LIMIT $2
	`, searchQuery, limit)

	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var entries []KnowledgeEntry
	for rows.Next() {
		var entry KnowledgeEntry
		err := rows.Scan(
			&entry.ID,
			&entry.Title,
			&entry.Content,
			&entry.Summary,
			&entry.Category,
			&entry.Tags,
			&entry.Source,
		)
		if err != nil {
			continue
		}
		entries = append(entries, entry)
	}

	return entries, nil
}

func getCategory(eventType string) string {
	switch eventType {
	case "pull_request", "commit":
		return "security"
	case "dependency_update":
		return "supply-chain"
	case "deployment":
		return "operations"
	default:
		return "general"
	}
}
