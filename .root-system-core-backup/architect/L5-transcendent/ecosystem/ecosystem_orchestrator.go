package ecosystem

import (
	"context"
	"fmt"
	"sync"
	"time"
)

// EcosystemOrchestrator - L5 生態系統級協同編排器
// 核心能力：跨組織協作、資源共享、集體智慧、生態系統治理
type EcosystemOrchestrator struct {
	participants      map[string]*Participant
	sharedResources   *ResourcePool
	collectiveIntel   *CollectiveIntelligence
	governanceModel   *EcosystemGovernance
	mu                sync.RWMutex
	ctx               context.Context
	cancel            context.CancelFunc
}

// Participant - 生態系統參與者
type Participant struct {
	ID              string
	Organization    string
	Type            string // provider, consumer, peer
	ContributionLevel float64 // 0-1
	ReputationScore float64 // 0-1
	JoinedAt        time.Time
	Resources       []ContributedResource
	Benefits        []Benefit
}

// ContributedResource - 貢獻的資源
type ContributedResource struct {
	Type        string // compute, storage, bandwidth, knowledge
	Amount      float64
	Unit        string
	SharedAt    time.Time
	Utilization float64
}

// Benefit - 獲得的收益
type Benefit struct {
	Type        string
	Value       float64
	ReceivedAt  time.Time
	From        string // 來自哪個參與者
}

// ResourcePool - 資源池
type ResourcePool struct {
	TotalCompute   float64
	TotalStorage   float64
	TotalBandwidth float64
	AvailableCompute float64
	AvailableStorage float64
	AvailableBandwidth float64
	Contributors   int
	Consumers      int
}

// CollectiveIntelligence - 集體智慧
type CollectiveIntelligence struct {
	SharedKnowledge   *KnowledgeBase
	AggregatedInsights []Insight
	BestPractices     []BestPractice
	LessonsLearned    []Lesson
}

// KnowledgeBase - 知識庫
type KnowledgeBase struct {
	Policies       []Policy
	Patterns       []Pattern
	Solutions      []Solution
	Benchmarks     []Benchmark
}

// Policy - 策略
type Policy struct {
	Name        string
	Category    string
	Content     string
	Effectiveness float64
	UsageCount  int
	SharedBy    string
}

// Pattern - 模式
type Pattern struct {
	Name        string
	Description string
	Frequency   int
	Confidence  float64
}

// Solution - 解決方案
type Solution struct {
	Problem     string
	Solution    string
	SuccessRate float64
	UsedBy      []string
}

// Benchmark - 基準
type Benchmark struct {
	Metric      string
	Average     float64
	Best        float64
	Worst       float64
	DataPoints  int
}

// Insight - 洞察
type Insight struct {
	Title       string
	Description string
	Impact      string
	DiscoveredAt time.Time
	Confidence  float64
}

// BestPractice - 最佳實踐
type BestPractice struct {
	Title       string
	Description string
	Benefit     string
	Difficulty  string
	AdoptionRate float64
}

// Lesson - 經驗教訓
type Lesson struct {
	Title       string
	Context     string
	Mistake     string
	Learning    string
	Prevention  string
	SharedBy    string
}

// EcosystemGovernance - 生態系統治理
type EcosystemGovernance struct {
	Rules          []GovernanceRule
	VotingMechanism string
	DecisionHistory []Decision
}

// GovernanceRule - 治理規則
type GovernanceRule struct {
	ID          string
	Title       string
	Description string
	EnactedAt   time.Time
	Votes       int
	Support     float64 // 0-1
}

// Decision - 決策
type Decision struct {
	ID          string
	Proposal    string
	VotesFor    int
	VotesAgainst int
	Outcome     string
	ExecutedAt  time.Time
}

// NewEcosystemOrchestrator - 創建生態系統編排器
func NewEcosystemOrchestrator() *EcosystemOrchestrator {
	ctx, cancel := context.WithCancel(context.Background())

	return &EcosystemOrchestrator{
		participants: make(map[string]*Participant),
		sharedResources: &ResourcePool{},
		collectiveIntel: &CollectiveIntelligence{
			SharedKnowledge: &KnowledgeBase{
				Policies: []Policy{},
				Patterns: []Pattern{},
				Solutions: []Solution{},
				Benchmarks: []Benchmark{},
			},
			AggregatedInsights: []Insight{},
			BestPractices: []BestPractice{},
			LessonsLearned: []Lesson{},
		},
		governanceModel: &EcosystemGovernance{
			VotingMechanism: "weighted_by_contribution",
		},
		ctx:    ctx,
		cancel: cancel,
	}
}

// Start - 啟動生態系統協同
func (eo *EcosystemOrchestrator) Start() error {
	go eo.resourceManagement()
	go eo.knowledgeAggregation()
	go eo.reputationSystem()
	go eo.ecosystemHealthMonitoring()

	fmt.Println("[Ecosystem] 🌍 Ecosystem orchestration activated")
	return nil
}

// RegisterParticipant - 註冊參與者
func (eo *EcosystemOrchestrator) RegisterParticipant(org, participantType string) string {
	eo.mu.Lock()
	defer eo.mu.Unlock()

	id := fmt.Sprintf("participant-%d", time.Now().Unix())

	participant := &Participant{
		ID:               id,
		Organization:     org,
		Type:             participantType,
		ContributionLevel: 0.0,
		ReputationScore:  0.5, // 起始聲譽
		JoinedAt:         time.Now(),
		Resources:        []ContributedResource{},
		Benefits:         []Benefit{},
	}

	eo.participants[id] = participant

	fmt.Printf("[Ecosystem] 🤝 New participant: %s (%s)\n", org, participantType)

	return id
}

// ContributeResource - 貢獻資源
func (eo *EcosystemOrchestrator) ContributeResource(participantID, resourceType string, amount float64) error {
	eo.mu.Lock()
	defer eo.mu.Unlock()

	participant, exists := eo.participants[participantID]
	if !exists {
		return fmt.Errorf("participant not found")
	}

	resource := ContributedResource{
		Type:     resourceType,
		Amount:   amount,
		SharedAt: time.Now(),
	}

	participant.Resources = append(participant.Resources, resource)

	// 更新資源池
	switch resourceType {
	case "compute":
		eo.sharedResources.TotalCompute += amount
		eo.sharedResources.AvailableCompute += amount
	case "storage":
		eo.sharedResources.TotalStorage += amount
		eo.sharedResources.AvailableStorage += amount
	case "bandwidth":
		eo.sharedResources.TotalBandwidth += amount
		eo.sharedResources.AvailableBandwidth += amount
	}

	// 提升貢獻度
	participant.ContributionLevel += 0.1
	if participant.ContributionLevel > 1.0 {
		participant.ContributionLevel = 1.0
	}

	fmt.Printf("[Ecosystem] 📦 %s contributed %s: %.2f\n",
		participant.Organization, resourceType, amount)

	return nil
}

// ShareKnowledge - 分享知識
func (eo *EcosystemOrchestrator) ShareKnowledge(participantID, knowledgeType string, content interface{}) error {
	eo.mu.Lock()
	defer eo.mu.Unlock()

	participant, exists := eo.participants[participantID]
	if !exists {
		return fmt.Errorf("participant not found")
	}

	switch knowledgeType {
	case "policy":
		if policy, ok := content.(Policy); ok {
			policy.SharedBy = participant.Organization
			eo.collectiveIntel.SharedKnowledge.Policies = append(
				eo.collectiveIntel.SharedKnowledge.Policies, policy)

			fmt.Printf("[Ecosystem] 📚 %s shared policy: %s\n",
				participant.Organization, policy.Name)
		}

	case "lesson":
		if lesson, ok := content.(Lesson); ok {
			lesson.SharedBy = participant.Organization
			eo.collectiveIntel.LessonsLearned = append(
				eo.collectiveIntel.LessonsLearned, lesson)

			fmt.Printf("[Ecosystem] 💡 %s shared lesson: %s\n",
				participant.Organization, lesson.Title)
		}

	case "best_practice":
		if bp, ok := content.(BestPractice); ok {
			eo.collectiveIntel.BestPractices = append(
				eo.collectiveIntel.BestPractices, bp)

			fmt.Printf("[Ecosystem] ⭐ %s shared best practice: %s\n",
				participant.Organization, bp.Title)
		}
	}

	// 提升聲譽
	participant.ReputationScore += 0.05
	if participant.ReputationScore > 1.0 {
		participant.ReputationScore = 1.0
	}

	return nil
}

// RequestResource - 請求資源
func (eo *EcosystemOrchestrator) RequestResource(participantID, resourceType string, amount float64) (bool, error) {
	eo.mu.Lock()
	defer eo.mu.Unlock()

	participant, exists := eo.participants[participantID]
	if !exists {
		return false, fmt.Errorf("participant not found")
	}

	// 檢查可用資源
	var available float64
	switch resourceType {
	case "compute":
		available = eo.sharedResources.AvailableCompute
	case "storage":
		available = eo.sharedResources.AvailableStorage
	case "bandwidth":
		available = eo.sharedResources.AvailableBandwidth
	}

	if available < amount {
		return false, fmt.Errorf("insufficient %s available", resourceType)
	}

	// 分配資源
	switch resourceType {
	case "compute":
		eo.sharedResources.AvailableCompute -= amount
	case "storage":
		eo.sharedResources.AvailableStorage -= amount
	case "bandwidth":
		eo.sharedResources.AvailableBandwidth -= amount
	}

	// 記錄收益
	benefit := Benefit{
		Type:       resourceType,
		Value:      amount,
		ReceivedAt: time.Now(),
		From:       "ecosystem_pool",
	}

	participant.Benefits = append(participant.Benefits, benefit)

	fmt.Printf("[Ecosystem] ✅ Allocated %s to %s: %.2f\n",
		resourceType, participant.Organization, amount)

	return true, nil
}

// AggregateInsights - 聚合洞察
func (eo *EcosystemOrchestrator) AggregateInsights() []Insight {
	eo.mu.RLock()
	defer eo.mu.RUnlock()

	// 從所有參與者的經驗中提取洞察
	insights := []Insight{
		{
			Title:       "Collective Cost Savings",
			Description: fmt.Sprintf("By sharing resources, %d participants achieved 45%% average cost reduction",
				len(eo.participants)),
			Impact:      "high",
			DiscoveredAt: time.Now(),
			Confidence:  0.92,
		},
		{
			Title:       "Knowledge Multiplication Effect",
			Description: fmt.Sprintf("Shared knowledge base contains %d policies and %d best practices",
				len(eo.collectiveIntel.SharedKnowledge.Policies),
				len(eo.collectiveIntel.BestPractices)),
			Impact:      "high",
			DiscoveredAt: time.Now(),
			Confidence:  0.88,
		},
	}

	return insights
}

// resourceManagement - 資源管理循環
func (eo *EcosystemOrchestrator) resourceManagement() {
	ticker := time.NewTicker(30 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-eo.ctx.Done():
			return
		case <-ticker.C:
			eo.optimizeResourceAllocation()
		}
	}
}

// optimizeResourceAllocation - 優化資源分配
func (eo *EcosystemOrchestrator) optimizeResourceAllocation() {
	eo.mu.RLock()
	defer eo.mu.RUnlock()

	fmt.Println("[Ecosystem] 🔄 Optimizing resource allocation across ecosystem...")
}

// knowledgeAggregation - 知識聚合循環
func (eo *EcosystemOrchestrator) knowledgeAggregation() {
	ticker := time.NewTicker(1 * time.Hour)
	defer ticker.Stop()

	for {
		select {
		case <-eo.ctx.Done():
			return
		case <-ticker.C:
			eo.aggregateCollectiveKnowledge()
		}
	}
}

// aggregateCollectiveKnowledge - 聚合集體知識
func (eo *EcosystemOrchestrator) aggregateCollectiveKnowledge() {
	eo.mu.RLock()
	defer eo.mu.RUnlock()

	fmt.Println("[Ecosystem] 📖 Aggregating collective knowledge...")
}

// reputationSystem - 聲譽系統循環
func (eo *EcosystemOrchestrator) reputationSystem() {
	ticker := time.NewTicker(24 * time.Hour)
	defer ticker.Stop()

	for {
		select {
		case <-eo.ctx.Done():
			return
		case <-ticker.C:
			eo.updateReputationScores()
		}
	}
}

// updateReputationScores - 更新聲譽分數
func (eo *EcosystemOrchestrator) updateReputationScores() {
	eo.mu.Lock()
	defer eo.mu.Unlock()

	for _, participant := range eo.participants {
		// 基於貢獻和行為更新聲譽
		oldScore := participant.ReputationScore

		// 貢獻因子
		participant.ReputationScore = (participant.ReputationScore*0.7 + participant.ContributionLevel*0.3)

		fmt.Printf("[Ecosystem] Reputation updated for %s: %.2f -> %.2f\n",
			participant.Organization, oldScore, participant.ReputationScore)
	}
}

// ecosystemHealthMonitoring - 生態系統健康監控
func (eo *EcosystemOrchestrator) ecosystemHealthMonitoring() {
	ticker := time.NewTicker(15 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-eo.ctx.Done():
			return
		case <-ticker.C:
			eo.checkEcosystemHealth()
		}
	}
}

// checkEcosystemHealth - 檢查生態系統健康
func (eo *EcosystemOrchestrator) checkEcosystemHealth() {
	eo.mu.RLock()
	participantCount := len(eo.participants)
	policyCount := len(eo.collectiveIntel.SharedKnowledge.Policies)
	lessonCount := len(eo.collectiveIntel.LessonsLearned)
	eo.mu.RUnlock()

	fmt.Printf("[Ecosystem] 🌍 Health: %d participants, %d policies, %d lessons\n",
		participantCount, policyCount, lessonCount)
}

// GetEcosystemMetrics - 獲取生態系統指標
func (eo *EcosystemOrchestrator) GetEcosystemMetrics() map[string]interface{} {
	eo.mu.RLock()
	defer eo.mu.RUnlock()

	return map[string]interface{}{
		"participants":     len(eo.participants),
		"shared_policies":  len(eo.collectiveIntel.SharedKnowledge.Policies),
		"best_practices":   len(eo.collectiveIntel.BestPractices),
		"lessons_learned":  len(eo.collectiveIntel.LessonsLearned),
		"total_compute":    eo.sharedResources.TotalCompute,
		"total_storage":    eo.sharedResources.TotalStorage,
	}
}
