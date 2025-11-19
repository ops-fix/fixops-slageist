-- AI Governance Advisor Database Schema
-- L1-Standalone Version

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Decisions table - stores all AI recommendations
CREATE TABLE IF NOT EXISTS decisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    decision_id VARCHAR(255) UNIQUE NOT NULL,

    -- Context
    event_type VARCHAR(50) NOT NULL,
    repository VARCHAR(255),
    pull_request_number INTEGER,

    -- Recommendation
    action VARCHAR(50) NOT NULL,
    confidence DECIMAL(3,2) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
    risk_level VARCHAR(20) NOT NULL,
    reasoning TEXT NOT NULL,
    evidence JSONB,
    alternatives JSONB,

    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255),
    metadata JSONB,

    -- Indexing
    CONSTRAINT valid_event_type CHECK (event_type IN ('pull_request', 'commit', 'issue', 'deployment', 'dependency_update')),
    CONSTRAINT valid_action CHECK (action IN ('approve', 'reject', 'approve_with_conditions', 'request_review')),
    CONSTRAINT valid_risk_level CHECK (risk_level IN ('low', 'medium', 'high', 'critical'))
);

-- Risk assessments table
CREATE TABLE IF NOT EXISTS risk_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id VARCHAR(255) UNIQUE NOT NULL,

    -- Risk scoring
    risk_score DECIMAL(3,2) NOT NULL CHECK (risk_score >= 0 AND risk_score <= 1),
    risk_level VARCHAR(20) NOT NULL,
    factors JSONB NOT NULL,

    -- Context
    context JSONB,
    scope VARCHAR(50) DEFAULT 'full',

    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,

    CONSTRAINT valid_risk_level_assessment CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    CONSTRAINT valid_scope CHECK (scope IN ('full', 'security_only', 'compliance_only'))
);

-- Remediation plans table
CREATE TABLE IF NOT EXISTS remediation_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_id VARCHAR(255) UNIQUE NOT NULL,

    -- Plan details
    steps JSONB NOT NULL,
    estimated_time VARCHAR(50),
    confidence DECIMAL(3,2) CHECK (confidence >= 0 AND confidence <= 1),
    auto_executable BOOLEAN DEFAULT FALSE,

    -- Context
    issue JSONB NOT NULL,
    context JSONB,
    constraints JSONB,

    -- Execution tracking
    status VARCHAR(50) DEFAULT 'pending',
    executed_at TIMESTAMP WITH TIME ZONE,
    execution_result JSONB,

    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,

    CONSTRAINT valid_status CHECK (status IN ('pending', 'in_progress', 'completed', 'failed', 'cancelled'))
);

-- Knowledge base for RAG
CREATE TABLE IF NOT EXISTS knowledge_base (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Content
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,

    -- Classification
    category VARCHAR(100) NOT NULL,
    tags TEXT[],
    source VARCHAR(255),

    -- Vector embedding metadata (actual vectors in Qdrant)
    embedding_id VARCHAR(255) UNIQUE,
    embedding_model VARCHAR(100),

    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,

    -- Full text search
    content_tsv TSVECTOR GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || content)) STORED
);

-- Audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Event details
    event_type VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100),
    resource_id VARCHAR(255),

    -- Actor
    user_id VARCHAR(255),
    user_email VARCHAR(255),

    -- Details
    changes JSONB,
    metadata JSONB,

    -- Network
    ip_address INET,
    user_agent TEXT,

    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_decisions_event_type ON decisions(event_type);
CREATE INDEX idx_decisions_risk_level ON decisions(risk_level);
CREATE INDEX idx_decisions_created_at ON decisions(created_at DESC);
CREATE INDEX idx_decisions_repository ON decisions(repository);

CREATE INDEX idx_risk_assessments_risk_level ON risk_assessments(risk_level);
CREATE INDEX idx_risk_assessments_created_at ON risk_assessments(created_at DESC);

CREATE INDEX idx_remediation_plans_status ON remediation_plans(status);
CREATE INDEX idx_remediation_plans_created_at ON remediation_plans(created_at DESC);

CREATE INDEX idx_knowledge_base_category ON knowledge_base(category);
CREATE INDEX idx_knowledge_base_tags ON knowledge_base USING gin(tags);
CREATE INDEX idx_knowledge_base_content_tsv ON knowledge_base USING gin(content_tsv);

CREATE INDEX idx_audit_logs_event_type ON audit_logs(event_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);

-- Insert sample knowledge base entries
INSERT INTO knowledge_base (title, content, category, tags, source) VALUES
(
    'Security Best Practices for Pull Requests',
    'All pull requests must undergo security review when modifying authentication, authorization, or data handling code. Changes to cryptographic functions require expert review. Secrets must never be committed to the repository.',
    'security',
    ARRAY['security', 'pull-request', 'best-practices'],
    'internal-policies'
),
(
    'Dependency Update Guidelines',
    'Major version updates require thorough testing. Security patches should be applied within 48 hours. All dependencies must have valid licenses. Use SBOM tools to track supply chain.',
    'supply-chain',
    ARRAY['dependencies', 'supply-chain', 'security'],
    'internal-policies'
),
(
    'High-Risk Code Patterns',
    'Direct SQL concatenation, eval() usage, unsafe deserialization, and command injection vulnerabilities are critical risks. Use parameterized queries, avoid dynamic code execution, validate all inputs.',
    'security',
    ARRAY['security', 'code-review', 'vulnerabilities'],
    'internal-policies'
);

-- Create a view for dashboard metrics
CREATE OR REPLACE VIEW decision_metrics AS
SELECT
    DATE_TRUNC('day', created_at) as date,
    event_type,
    risk_level,
    action,
    COUNT(*) as count,
    AVG(confidence) as avg_confidence
FROM decisions
GROUP BY DATE_TRUNC('day', created_at), event_type, risk_level, action;
