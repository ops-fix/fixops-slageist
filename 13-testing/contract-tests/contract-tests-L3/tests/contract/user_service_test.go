package contract

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/pact-foundation/pact-go/dsl"
	"github.com/pact-foundation/pact-go/types"
	"github.com/stretchr/testify/assert"
)

type User struct {
	ID       string `json:"id"`
	Email    string `json:"email"`
	Name     string `json:"name"`
	TenantID string `json:"tenantId"`
	Status   string `json:"status"`
}

type UserServiceClient struct {
	baseURL    string
	httpClient *http.Client
}

func NewUserServiceClient(baseURL string) *UserServiceClient {
	return &UserServiceClient{
		baseURL: baseURL,
		httpClient: &http.Client{
			Timeout: 5 * time.Second,
		},
	}
}

func (c *UserServiceClient) GetUser(id string) (*User, error) {
	req, err := http.NewRequest(http.MethodGet, fmt.Sprintf("%s/users/%s", c.baseURL, id), nil)
	if err != nil {
		return nil, err
	}

	req.Header.Set("Authorization", "Bearer valid-token")
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("unexpected status: %d", resp.StatusCode)
	}

	var user User
	if err := json.NewDecoder(resp.Body).Decode(&user); err != nil {
		return nil, err
	}

	return &user, nil
}

func TestUserServiceContract(t *testing.T) {
	pact := &dsl.Pact{
		Consumer: "ai-platform-api",
		Provider: "user-service",
		Host:     "localhost",
		PactDir:  "./pacts",
	}
	defer pact.Teardown()

	userID := "user-123"

	if err := os.MkdirAll(pact.PactDir, 0o755); err != nil {
		t.Fatalf("failed to create pact directory: %v", err)
	}

	pact.
		AddInteraction().
		Given("user exists with id user-123").
		UponReceiving("a request for user details").
		WithRequest(dsl.Request{
			Method: http.MethodGet,
			Path:   dsl.String(fmt.Sprintf("/users/%s", userID)),
			Headers: dsl.MapMatcher{
				"Authorization": dsl.String("Bearer valid-token"),
				"Content-Type":  dsl.String("application/json"),
			},
		}).
		WillRespondWith(dsl.Response{
			Status: 200,
			Headers: dsl.MapMatcher{
				"Content-Type": dsl.String("application/json"),
			},
			Body: dsl.Match(&User{
				ID:       userID,
				Email:    "test@example.com",
				Name:     "Test User",
				TenantID: "tenant-1",
				Status:   "active",
			}),
		})

	err := pact.Verify(func() error {
		client := NewUserServiceClient(fmt.Sprintf("http://localhost:%d", pact.Server.Port))
		user, err := client.GetUser(userID)
		if err != nil {
			return err
		}

		if user.ID != userID {
			return fmt.Errorf("unexpected id %s", user.ID)
		}

		return nil
	})

	assert.NoError(t, err)

	if err := pact.WritePact(); err != nil {
		t.Fatalf("failed to write pact: %v", err)
	}

	brokerURL := os.Getenv("PACT_BROKER_URL")
	if brokerURL != "" {
		pactFile := filepath.Join(pact.PactDir, fmt.Sprintf("%s-%s.json", pact.Consumer, pact.Provider))
		publishErr := pact.PublishPacts(types.PublishRequest{
			PactURLs:        []string{pactFile},
			PactBroker:      brokerURL,
			ConsumerVersion: os.Getenv("PACT_CONSUMER_VERSION"),
		})
		assert.NoError(t, publishErr)
	} else {
		t.Log("PACT_BROKER_URL not set, skipping pact publish")
	}
}
