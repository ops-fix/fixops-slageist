package database

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

type DatabaseManager struct {
	ReadPool  *sql.DB
	WritePool *sql.DB
	Config    *Config
	Metrics   MetricsRecorder
}

type Config struct {
	MaxOpenConns    int           `json:"max_open_conns"`
	MaxIdleConns    int           `json:"max_idle_conns"`
	ConnMaxLifetime time.Duration `json:"conn_max_lifetime"`
	ConnMaxIdleTime time.Duration `json:"conn_max_idle_time"`
}

type MetricsRecorder interface {
	ObservePoolConfig(role string, cfg *Config)
}

func (dm *DatabaseManager) Initialize() error {
	if dm.Config == nil {
		return fmt.Errorf("database configuration is required")
	}
	if dm.ReadPool != nil {
		dm.configurePool(dm.ReadPool, dm.Config, "read")
	}
	if dm.WritePool != nil {
		writeCfg := *dm.Config
		writeCfg.MaxOpenConns = dm.Config.MaxOpenConns / 2
		writeCfg.MaxIdleConns = dm.Config.MaxIdleConns / 2
		dm.configurePool(dm.WritePool, &writeCfg, "write")
	}
	return nil
}

func (dm *DatabaseManager) configurePool(pool *sql.DB, cfg *Config, role string) {
	pool.SetMaxOpenConns(cfg.MaxOpenConns)
	pool.SetMaxIdleConns(cfg.MaxIdleConns)
	pool.SetConnMaxLifetime(cfg.ConnMaxLifetime)
	pool.SetConnMaxIdleTime(cfg.ConnMaxIdleTime)
	if dm.Metrics != nil {
		dm.Metrics.ObservePoolConfig(role, cfg)
	}
}

func (dm *DatabaseManager) ExecuteRead(ctx context.Context, query string, args ...interface{}) (*sql.Rows, error) {
	return dm.ReadPool.QueryContext(ctx, query, args...)
}

func (dm *DatabaseManager) ExecuteWrite(ctx context.Context, query string, args ...interface{}) (sql.Result, error) {
	return dm.WritePool.ExecContext(ctx, query, args...)
}
