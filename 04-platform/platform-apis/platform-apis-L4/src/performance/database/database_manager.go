package database

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

// Metrics captures observability hooks for database operations.
type Metrics interface {
	RecordPoolConfiguration(role string, cfg Config)
	RecordError(operation string, err error)
}

// Config controls connection pooling behavior for primary and replica pools.
type Config struct {
	MaxOpenConns    int           `json:"max_open_conns"`
	MaxIdleConns    int           `json:"max_idle_conns"`
	ConnMaxLifetime time.Duration `json:"conn_max_lifetime"`
	ConnMaxIdleTime time.Duration `json:"conn_max_idle_time"`
}

// Manager coordinates read/write pools and surface metrics.
type Manager struct {
	readPool  *sql.DB
	writePool *sql.DB
	config    Config
	metrics   Metrics
}

// New constructs a manager ensuring both pools are defined.
func New(readPool, writePool *sql.DB, cfg Config, metrics Metrics) (*Manager, error) {
	if readPool == nil || writePool == nil {
		return nil, errors.New("both read and write pools are required")
	}
	return &Manager{
		readPool:  readPool,
		writePool: writePool,
		config:    cfg,
		metrics:   metrics,
	}, nil
}

// Initialize applies pooling limits to both read and write pools.
func (m *Manager) Initialize() error {
	if err := m.applyPoolConfig(m.readPool, m.config); err != nil {
		m.recordError("configure_read_pool", err)
		return err
	}

	writeCfg := Config{
		MaxOpenConns:    max(1, m.config.MaxOpenConns/2),
		MaxIdleConns:    max(1, m.config.MaxIdleConns/2),
		ConnMaxLifetime: m.config.ConnMaxLifetime,
		ConnMaxIdleTime: m.config.ConnMaxIdleTime,
	}
	if err := m.applyPoolConfig(m.writePool, writeCfg); err != nil {
		m.recordError("configure_write_pool", err)
		return err
	}

	m.recordPoolConfiguration("read", m.config)
	m.recordPoolConfiguration("write", writeCfg)
	return nil
}

// ExecuteRead runs read-only queries through the replica pool.
func (m *Manager) ExecuteRead(ctx context.Context, query string, args ...interface{}) (*sql.Rows, error) {
	if m.readPool == nil {
		return nil, errors.New("read pool is not configured")
	}
	rows, err := m.readPool.QueryContext(ctx, query, args...)
	if err != nil {
		m.recordError("read", err)
	}
	return rows, err
}

// ExecuteWrite runs mutations against the primary pool.
func (m *Manager) ExecuteWrite(ctx context.Context, query string, args ...interface{}) (sql.Result, error) {
	if m.writePool == nil {
		return nil, errors.New("write pool is not configured")
	}
	result, err := m.writePool.ExecContext(ctx, query, args...)
	if err != nil {
		m.recordError("write", err)
	}
	return result, err
}

// Ping verifies that both pools are reachable.
func (m *Manager) Ping(ctx context.Context) error {
	if err := m.readPool.PingContext(ctx); err != nil {
		m.recordError("ping_read", err)
		return err
	}
	if err := m.writePool.PingContext(ctx); err != nil {
		m.recordError("ping_write", err)
		return err
	}
	return nil
}

func (m *Manager) applyPoolConfig(db *sql.DB, cfg Config) error {
	if cfg.MaxOpenConns > 0 {
		db.SetMaxOpenConns(cfg.MaxOpenConns)
	}
	if cfg.MaxIdleConns > 0 {
		db.SetMaxIdleConns(cfg.MaxIdleConns)
	}
	if cfg.ConnMaxLifetime > 0 {
		db.SetConnMaxLifetime(cfg.ConnMaxLifetime)
	}
	if cfg.ConnMaxIdleTime > 0 {
		db.SetConnMaxIdleTime(cfg.ConnMaxIdleTime)
	}
	return nil
}

func (m *Manager) recordPoolConfiguration(role string, cfg Config) {
	if m.metrics != nil {
		m.metrics.RecordPoolConfiguration(role, cfg)
	}
}

func (m *Manager) recordError(operation string, err error) {
	if m.metrics != nil {
		m.metrics.RecordError(operation, err)
	}
}

func max(a, b int) int {
	if a > b {
		return a
	}
	return b
}
