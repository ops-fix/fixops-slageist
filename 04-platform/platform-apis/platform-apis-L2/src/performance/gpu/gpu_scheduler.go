package gpu

import (
	"fmt"
	"time"
)

type Scheduler struct {
	NodeManager  NodeManager
	TaskQueue    TaskQueue
	ResourcePool ResourcePool
	Metrics      MetricsRecorder
}

type Task struct {
	ID        string
	TenantID  string
	ModelType string
	GPUMemory int64
	Priority  int
	Timeout   time.Duration
	Resources ResourceRequest
}

type ResourceRequest struct {
	GPU int64
	CPU int64
	RAM int64
}

type NodeManager interface {
	SelectOptimalNode(task *Task) (*Node, error)
}

type TaskQueue interface {
	Requeue(task *Task)
}

type ResourcePool interface {
	Reserve(node *Node, resources ResourceRequest) error
}

type MetricsRecorder interface {
	ObserveSchedule(task *Task, node *Node)
}

type Node struct {
	Name      string
	GPUMemory int64
	Labels    map[string]string
}

func (s *Scheduler) ScheduleTask(task *Task) error {
	node, err := s.NodeManager.SelectOptimalNode(task)
	if err != nil {
		s.TaskQueue.Requeue(task)
		return fmt.Errorf("no suitable node: %w", err)
	}

	if err := s.ResourcePool.Reserve(node, task.Resources); err != nil {
		s.TaskQueue.Requeue(task)
		return fmt.Errorf("failed to reserve resources: %w", err)
	}

	if s.Metrics != nil {
		s.Metrics.ObserveSchedule(task, node)
	}
	return nil
}
