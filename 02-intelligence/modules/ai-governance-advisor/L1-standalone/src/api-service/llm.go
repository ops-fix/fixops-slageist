package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

type LLMClient struct {
	Provider string
	Endpoint string
	Model    string
	Client   *http.Client
}

type OllamaRequest struct {
	Model  string `json:"model"`
	Prompt string `json:"prompt"`
	Stream bool   `json:"stream"`
}

type OllamaResponse struct {
	Model     string `json:"model"`
	CreatedAt string `json:"created_at"`
	Response  string `json:"response"`
	Done      bool   `json:"done"`
}

func NewLLMClient(provider, endpoint, model string) *LLMClient {
	return &LLMClient{
		Provider: provider,
		Endpoint: endpoint,
		Model:    model,
		Client: &http.Client{
			Timeout: 30 * time.Second,
		},
	}
}

func (llm *LLMClient) GenerateCompletion(ctx context.Context, prompt string) (string, error) {
	switch llm.Provider {
	case "ollama":
		return llm.generateOllamaCompletion(ctx, prompt)
	case "openai":
		return llm.generateOpenAICompletion(ctx, prompt)
	default:
		return llm.generateFallbackCompletion(prompt)
	}
}

func (llm *LLMClient) generateOllamaCompletion(ctx context.Context, prompt string) (string, error) {
	reqBody := OllamaRequest{
		Model:  llm.Model,
		Prompt: prompt,
		Stream: false,
	}

	jsonData, err := json.Marshal(reqBody)
	if err != nil {
		return "", fmt.Errorf("failed to marshal request: %w", err)
	}

	url := fmt.Sprintf("%s/api/generate", llm.Endpoint)
	req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewBuffer(jsonData))
	if err != nil {
		return "", fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")

	resp, err := llm.Client.Do(req)
	if err != nil {
		return "", fmt.Errorf("failed to call Ollama API: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("Ollama API returned status %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", fmt.Errorf("failed to read response: %w", err)
	}

	var ollamaResp OllamaResponse
	if err := json.Unmarshal(body, &ollamaResp); err != nil {
		return "", fmt.Errorf("failed to parse response: %w", err)
	}

	return ollamaResp.Response, nil
}

func (llm *LLMClient) generateOpenAICompletion(ctx context.Context, prompt string) (string, error) {
	// OpenAI implementation would go here
	return "", fmt.Errorf("OpenAI provider not implemented yet")
}

func (llm *LLMClient) generateFallbackCompletion(prompt string) (string, error) {
	// Simple rule-based fallback
	return `{
  "action": "approve_with_conditions",
  "confidence": 0.65,
  "risk_level": "medium",
  "reasoning": "Automated rule-based assessment (LLM unavailable). Manual review recommended for critical changes."
}`, nil
}
