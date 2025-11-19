# Shared Types Module

## Overview
The Shared Types module provides type definitions, schemas, and interfaces used across the AI governance platform.

## Purpose
- Define platform-wide data structures
- Provide type safety across services
- Enable schema validation
- Support API contract enforcement
- Ensure data consistency

## Prerequisites
- TypeScript for type definitions
- Protocol Buffers compiler for .proto files
- JSON Schema validator

## Development
```bash
npm install
npm run build
npm run generate:types
npm test
```

## Type Definitions

### TypeScript Types
```typescript
// types/model.ts
export interface Model {
  id: string;
  name: string;
  version: string;
  status: ModelStatus;
  metadata: ModelMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export enum ModelStatus {
  DRAFT = 'draft',
  DEPLOYED = 'deployed',
  ARCHIVED = 'archived'
}

export interface ModelMetadata {
  framework: string;
  algorithm: string;
  metrics: Record<string, number>;
  tags: string[];
}
```

### Protocol Buffers
```protobuf
// proto/model.proto
syntax = "proto3";

package ai.governance;

message Model {
  string id = 1;
  string name = 2;
  string version = 3;
  ModelStatus status = 4;
  ModelMetadata metadata = 5;
}

enum ModelStatus {
  DRAFT = 0;
  DEPLOYED = 1;
  ARCHIVED = 2;
}
```

### JSON Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "name": { "type": "string", "minLength": 1 },
    "version": { "type": "string", "pattern": "^\\d+\\.\\d+\\.\\d+$" },
    "status": { "enum": ["draft", "deployed", "archived"] }
  },
  "required": ["id", "name", "version", "status"]
}
```

## Usage
```typescript
import { Model, validateModel } from '@ai-governance/types';

const model: Model = {
  id: '123',
  name: 'fraud-detection',
  version: '1.0.0',
  status: ModelStatus.DEPLOYED,
  // ...
};

const isValid = validateModel(model);
```

## Governance Integration
Uses schemas from `01-core/metadata-schemas`.
