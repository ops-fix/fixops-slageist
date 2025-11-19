# 13-testing

## Module Overview
This module is part of the ops-core-root-system architecture.

## Maturity Levels
- **L1-standalone**: Standalone implementation
- **L2-kubernetes**: Kubernetes-native implementation
- **L3-enterprise**: Enterprise-grade with governance
- **L4-multi-cloud**: Multi-cloud orchestration
- **L5-autonomous**: Autonomous self-healing

## Featured Submodules
- `performance-tests/`: K6 scenarios, automation scripts, and reporting utilities for load, stress,
  and spike testing pipelines.

## Quick Start
See individual level READMEs for specific implementation details.

## 程式碼品質與測試策略

### 測試金字塔架構

- **單元測試 (Unit Tests) – 70%**
- **整合測試 (Integration Tests) – 20%**
- **端到端測試 (E2E Tests) – 10%**

以下提供 Go 語言範例，作為在 ops-core-root-system 中實踐測試金字塔的參考實作。測試使用 [`stretchr/testify`](https://github.com/stretchr/testify) 搭配模擬物件以確保領域邏輯獨立於基礎設施，並示範如何使用 Testcontainers 建立整合測試環境。

#### 單元測試 (Unit Tests)

```go
// 用戶服務單元測試
package user

import (
    "context"
    "errors"
    "testing"

    "github.com/stretchr/testify/assert"
    "github.com/stretchr/testify/mock"
)

type MockUserRepository struct {
    mock.Mock
}

func (m *MockUserRepository) GetByID(ctx context.Context, id string) (*User, error) {
    args := m.Called(ctx, id)
    if user, ok := args.Get(0).(*User); ok {
        return user, args.Error(1)
    }
    return nil, args.Error(1)
}

func (m *MockUserRepository) Create(ctx context.Context, user *User) error {
    args := m.Called(ctx, user)
    return args.Error(0)
}

func TestUserService_CreateUser(t *testing.T) {
    t.Run("success_create_user", func(t *testing.T) {
        mockRepo := new(MockUserRepository)
        service := NewUserService(mockRepo)

        user := &User{
            ID:       "user-123",
            Email:    "test@example.com",
            TenantID: "tenant-1",
            Status:   "active",
        }

        mockRepo.On("Create", mock.Anything, user).Return(nil)

        err := service.CreateUser(context.Background(), user)

        assert.NoError(t, err)
        mockRepo.AssertExpectations(t)
    })

    t.Run("invalid_email_format", func(t *testing.T) {
        mockRepo := new(MockUserRepository)
        service := NewUserService(mockRepo)

        user := &User{
            ID:       "user-123",
            Email:    "invalid-email",
            TenantID: "tenant-1",
        }

        err := service.CreateUser(context.Background(), user)

        assert.Error(t, err)
        assert.Contains(t, err.Error(), "invalid email format")
    })

    t.Run("duplicate_user_error", func(t *testing.T) {
        mockRepo := new(MockUserRepository)
        service := NewUserService(mockRepo)

        user := &User{
            ID:       "user-123",
            Email:    "test@example.com",
            TenantID: "tenant-1",
        }

        mockRepo.On("Create", mock.Anything, user).Return(errors.New("duplicate user"))

        err := service.CreateUser(context.Background(), user)

        assert.Error(t, err)
        assert.Contains(t, err.Error(), "duplicate user")
        mockRepo.AssertExpectations(t)
    })
}

// AI 模型服務單元測試
func TestAIModelService_ProcessRequest(t *testing.T) {
    tests := []struct {
        name           string
        input          *AIRequest
        expectedResult *AIResponse
        expectedError  error
        setupMock      func(*MockModelClient)
    }{
        {
            name: "successful_text_generation",
            input: &AIRequest{
                Type:     "text_generation",
                Content:  "Generate a summary",
                ModelID:  "gpt-3.5",
                TenantID: "tenant-1",
            },
            expectedResult: &AIResponse{
                Content: "This is a generated summary",
                Tokens:  25,
                Latency: 150,
            },
            setupMock: func(m *MockModelClient) {
                m.On("Generate", mock.Anything, mock.Anything).Return(
                    &GenerationResult{
                        Text:   "This is a generated summary",
                        Tokens: 25,
                    }, nil)
            },
        },
        {
            name: "rate_limit_exceeded",
            input: &AIRequest{
                Type:     "text_generation",
                Content:  "Test content",
                ModelID:  "gpt-4",
                TenantID: "tenant-1",
            },
            expectedError: ErrRateLimitExceeded,
            setupMock: func(m *MockModelClient) {
                m.On("Generate", mock.Anything, mock.Anything).Return(
                    nil, ErrRateLimitExceeded)
            },
        },
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            mockClient := new(MockModelClient)
            tt.setupMock(mockClient)

            service := NewAIModelService(mockClient)
            result, err := service.ProcessRequest(context.Background(), tt.input)

            if tt.expectedError != nil {
                assert.Error(t, err)
                assert.Equal(t, tt.expectedError, err)
            } else {
                assert.NoError(t, err)
                assert.Equal(t, tt.expectedResult.Content, result.Content)
                assert.Equal(t, tt.expectedResult.Tokens, result.Tokens)
            }

            mockClient.AssertExpectations(t)
        })
    }
}
```

#### 整合測試 (Integration Tests)

```go
// 資料庫整合測試
package integration

import (
    "context"
    "database/sql"
    "testing"
    "time"

    "github.com/stretchr/testify/assert"
    "github.com/testcontainers/testcontainers-go"
    "github.com/testcontainers/testcontainers-go/modules/postgres"
)

type IntegrationTestSuite struct {
    db        *sql.DB
    container *postgres.PostgreSQLContainer
    ctx       context.Context
}

func (suite *IntegrationTestSuite) SetupSuite() {
    suite.ctx = context.Background()

    postgresContainer, err := postgres.RunContainer(suite.ctx,
        testcontainers.WithImage("postgres:15-alpine"),
        postgres.WithDatabase("testdb"),
        postgres.WithUsername("testuser"),
        postgres.WithPassword("testpass"),
    )
    if err != nil {
        panic(err)
    }

    suite.container = postgresContainer

    connStr, err := postgresContainer.ConnectionString(suite.ctx, "sslmode=disable")
    if err != nil {
        panic(err)
    }

    suite.db, err = sql.Open("postgres", connStr)
    if err != nil {
        panic(err)
    }

    suite.runMigrations()
}

func (suite *IntegrationTestSuite) TearDownSuite() {
    suite.db.Close()
    suite.container.Terminate(suite.ctx)
}

func (suite *IntegrationTestSuite) TestUserRepository_CRUD() {
    repo := NewUserRepository(suite.db)

    user := &User{
        ID:       "test-user-1",
        Email:    "test@example.com",
        TenantID: "tenant-1",
        Status:   "active",
    }

    err := repo.Create(suite.ctx, user)
    assert.NoError(suite.T(), err)

    retrievedUser, err := repo.GetByID(suite.ctx, user.ID)
    assert.NoError(suite.T(), err)
    assert.Equal(suite.T(), user.Email, retrievedUser.Email)
    assert.Equal(suite.T(), user.TenantID, retrievedUser.TenantID)

    retrievedUser.Status = "inactive"
    err = repo.Update(suite.ctx, retrievedUser)
    assert.NoError(suite.T(), err)

    updatedUser, err := repo.GetByID(suite.ctx, user.ID)
    assert.NoError(suite.T(), err)
    assert.Equal(suite.T(), "inactive", updatedUser.Status)

    err = repo.Delete(suite.ctx, user.ID)
    assert.NoError(suite.T(), err)

    _, err = repo.GetByID(suite.ctx, user.ID)
    assert.Error(suite.T(), err)
    assert.Equal(suite.T(), ErrUserNotFound, err)
}

func (suite *IntegrationTestSuite) TestCacheManager_Integration() {
    redisContainer, err := testcontainers.GenericContainer(suite.ctx, testcontainers.GenericContainerRequest{
        ContainerRequest: testcontainers.ContainerRequest{
            Image:        "redis:7-alpine",
            ExposedPorts: []string{"6379/tcp"},
        },
        Started: true,
    })
    assert.NoError(suite.T(), err)
    defer redisContainer.Terminate(suite.ctx)

    endpoint, err := redisContainer.Endpoint(suite.ctx, "")
    assert.NoError(suite.T(), err)

    cacheManager := NewCacheManager(endpoint)

    key := "test:key:1"
    value := "test value"

    err = cacheManager.Set(suite.ctx, key, value, time.Minute)
    assert.NoError(suite.T(), err)

    retrievedValue, err := cacheManager.Get(suite.ctx, key)
    assert.NoError(suite.T(), err)
    assert.Equal(suite.T(), value, retrievedValue)

    err = cacheManager.Set(suite.ctx, key, value, time.Millisecond)
    assert.NoError(suite.T(), err)

    time.Sleep(time.Millisecond * 10)

    _, err = cacheManager.Get(suite.ctx, key)
    assert.Error(suite.T(), err)
    assert.Equal(suite.T(), ErrCacheKeyNotFound, err)
}
```

#### 端到端測試 (E2E Tests)

```go
// API 端到端測試
package e2e

import (
    "bytes"
    "encoding/json"
    "net/http"
    "testing"
    "time"
)

type E2ETestSuite struct {
    baseURL    string
    httpClient *http.Client
    authToken  string
}

func (suite *E2ETestSuite) SetupSuite() {
    suite.baseURL = "http://localhost:8080"
    suite.httpClient = &http.Client{
        Timeout: time.Second * 30,
    }

    // getAuthToken 實作省略，請依實際認證流程補充
    suite.authToken = suite.getAuthToken()
}

func (suite *E2ETestSuite) TestCompleteUserWorkflow() {
    tenant := &CreateTenantRequest{
        Name: "Tenant A",
    }

    suite.createTenant(tenant)

    userReq := &CreateUserRequest{
        Email:    "test@example.com",
        TenantID: tenant.ID,
    }

    createdUser := suite.createUser(userReq)

    suite.assignRole(createdUser.ID, "admin")

    suite.triggerAIWorkflow(createdUser.ID)
}

func (suite *E2ETestSuite) createTenant(req *CreateTenantRequest) {
    payload, _ := json.Marshal(req)
    httpReq, _ := http.NewRequest(http.MethodPost, suite.baseURL+"/tenants", bytes.NewBuffer(payload))
    httpReq.Header.Set("Authorization", "Bearer "+suite.authToken)
    httpReq.Header.Set("Content-Type", "application/json")

    resp, err := suite.httpClient.Do(httpReq)
    if err != nil {
        panic(err)
    }
    defer resp.Body.Close()

    if resp.StatusCode != http.StatusCreated {
        panic("failed to create tenant")
    }
}

// createUser、assignRole、triggerAIWorkflow 省略，其實作需涵蓋 API 驗證與邊界條件測試。
```

> 📌 **對齊指引**：將上述測試類型對映到 `13-testing` 模組內對應的子目錄（`fuzz/`、`contract-tests/`、`e2e/` 等），確保測試資產依據金字塔比例持續擴充，並於 CI/CD 流程中設定不同的執行頻率與資源配額。
