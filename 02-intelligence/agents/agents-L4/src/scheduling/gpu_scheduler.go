package scheduling

import (
	"errors"
	"fmt"
	"sort"
	"time"
)

// ResourceRequest captures CPU and memory requirements paired with GPU memory.
type ResourceRequest struct {
	CPUMilli    int64
	MemoryBytes int64
}

// GPUTask describes an accelerated workload submitted by a tenant.
type GPUTask struct {
	ID        string
	TenantID  string
	ModelType string
	GPUMemory int64
	Priority  int
	Timeout   time.Duration
	Resources ResourceRequest
}

// GPUNode models the scheduling attributes for an accelerator-enabled node.
type GPUNode struct {
	ID                string
	GPUType           string
	AllocatableGPUMem int64
	AllocatableCPU    int64
	AllocatableMemory int64
	ActiveTasks       int
	Labels            map[string]string
	Taints            map[string]string
	LastScheduled     time.Time
}

// NodeManager exposes cluster inventory and reservation primitives.
type NodeManager interface {
	ListAvailableNodes() ([]*GPUNode, error)
	Reserve(nodeID, taskID string, resources ResourceRequest) error
}

// TaskQueue allows tasks to be re-queued when scheduling fails.
type TaskQueue interface {
	Requeue(task *GPUTask, reason error)
}

// ResourcePool manages GPU allocations and releases.
type ResourcePool interface {
	Allocate(nodeID, taskID string, resources ResourceRequest, gpuMemory int64) error
	Release(nodeID, taskID string)
}

// GPUMetrics records scheduling outcomes for observability.
type GPUMetrics interface {
	RecordSchedule(taskID, nodeID string, latency time.Duration)
	RecordFailure(taskID string, reason error)
}

// GPUScheduler selects accelerator nodes and coordinates reservations.
type GPUScheduler struct {
	nodeManager  NodeManager
	taskQueue    TaskQueue
	resourcePool ResourcePool
	metrics      GPUMetrics
}

// NewScheduler constructs a scheduler with its dependencies.
func NewScheduler(nodeManager NodeManager, taskQueue TaskQueue, resourcePool ResourcePool, metrics GPUMetrics) (*GPUScheduler, error) {
	if nodeManager == nil || resourcePool == nil {
		return nil, errors.New("node manager and resource pool are required")
	}
	return &GPUScheduler{
		nodeManager:  nodeManager,
		taskQueue:    taskQueue,
		resourcePool: resourcePool,
		metrics:      metrics,
	}, nil
}

// ScheduleTask evaluates nodes and reserves capacity for the task.
func (gs *GPUScheduler) ScheduleTask(task *GPUTask) error {
	if task == nil {
		return errors.New("task cannot be nil")
	}

	start := time.Now()
	node, err := gs.selectOptimalNode(task)
	if err != nil {
		gs.recordFailure(task, err)
		return err
	}

	if err := gs.resourcePool.Allocate(node.ID, task.ID, task.Resources, task.GPUMemory); err != nil {
		wrapped := fmt.Errorf("resource allocation failed: %w", err)
		gs.recordFailure(task, wrapped)
		return wrapped
	}

	if err := gs.nodeManager.Reserve(node.ID, task.ID, task.Resources); err != nil {
		gs.resourcePool.Release(node.ID, task.ID)
		wrapped := fmt.Errorf("node reservation failed: %w", err)
		gs.recordFailure(task, wrapped)
		return wrapped
	}

	if gs.metrics != nil {
		gs.metrics.RecordSchedule(task.ID, node.ID, time.Since(start))
	}

	return nil
}

func (gs *GPUScheduler) recordFailure(task *GPUTask, err error) {
	if gs.taskQueue != nil {
		gs.taskQueue.Requeue(task, err)
	}
	if gs.metrics != nil {
		gs.metrics.RecordFailure(task.ID, err)
	}
}

func (gs *GPUScheduler) selectOptimalNode(task *GPUTask) (*GPUNode, error) {
	nodes, err := gs.nodeManager.ListAvailableNodes()
	if err != nil {
		return nil, fmt.Errorf("list nodes: %w", err)
	}
	if len(nodes) == 0 {
		return nil, errors.New("no GPU nodes available")
	}

	candidates := make([]*GPUNode, 0, len(nodes))
	for _, node := range nodes {
		if node.AllocatableGPUMem < task.GPUMemory {
			continue
		}
		if node.AllocatableCPU < task.Resources.CPUMilli {
			continue
		}
		if node.AllocatableMemory < task.Resources.MemoryBytes {
			continue
		}
		if node.Taints != nil {
			if _, tainted := node.Taints["nvidia.com/gpu"]; tainted {
				if node.Labels == nil || node.Labels["scheduler.ai/compatible"] != "true" {
					continue
				}
			}
		}
		candidates = append(candidates, node)
	}

	if len(candidates) == 0 {
		return nil, fmt.Errorf("no GPU nodes satisfy requirements: gpu_memory=%d cpu=%d memory=%d", task.GPUMemory, task.Resources.CPUMilli, task.Resources.MemoryBytes)
	}

	// Pre-compute scores for all candidates to avoid O(n²) complexity
	type scoredNode struct {
		node  *GPUNode
		score int64
	}
	scored := make([]scoredNode, len(candidates))
	for i, node := range candidates {
		scored[i] = scoredNode{
			node:  node,
			score: scoringFunction(node, task),
		}
	}

	sort.SliceStable(scored, func(i, j int) bool {
		if scored[i].score == scored[j].score {
			if scored[i].node.ActiveTasks == scored[j].node.ActiveTasks {
				return scored[i].node.LastScheduled.Before(scored[j].node.LastScheduled)
			}
			return scored[i].node.ActiveTasks < scored[j].node.ActiveTasks
		}
		return scored[i].score < scored[j].score
	})

	return scored[0].node, nil
}

func scoringFunction(node *GPUNode, task *GPUTask) int64 {
	remaining := node.AllocatableGPUMem - task.GPUMemory
	cpuHeadroom := node.AllocatableCPU - task.Resources.CPUMilli
	memoryHeadroom := node.AllocatableMemory - task.Resources.MemoryBytes

	if remaining < 0 || cpuHeadroom < 0 || memoryHeadroom < 0 {
		return int64(^uint64(0) >> 1)
	}

	// Lower score is better. We bias towards nodes with minimal GPU fragmentation and lower active tasks.
	penalty := int64(node.ActiveTasks * 100)
	return remaining/1024 + cpuHeadroom/100 + memoryHeadroom/1024 + penalty
}
