# GitHub Issue Comment Event Support

## Overview

This document describes the support for GitHub `issue_comment` events, which enables the system to retrieve and process trigger comments from GitHub issues and pull requests.

## Problem Solved

Previously, the GitHub integration layer did not support `issue_comment` events, which prevented the system from:
- Retrieving trigger comments that activate GitHub Copilot agents
- Processing comment-based automation triggers
- Responding to comment events on issues and pull requests

## Implementation

### 1. Type Definitions (`root-system-core/integrations/github/types.ts`)

Added the `ISSUE_COMMENT` event type to the `GitHubEventType` enum:

```typescript
export enum GitHubEventType {
  // ... other types
  ISSUE_COMMENT = 'issue_comment',
  // ... other types
}
```

Added the `GitHubIssueCommentEvent` interface:

```typescript
export interface GitHubIssueCommentEvent extends GitHubWebhookEvent {
  type: GitHubEventType.ISSUE_COMMENT;
  action: 'created' | 'edited' | 'deleted';
  payload: {
    issue: {
      number: number;
      title: string;
      body: string;
      state: string;
      user: { login: string; };
      pull_request?: { url: string; };
    };
    comment: {
      id: number;
      body: string;
      user: { login: string; };
      created_at: string;
      updated_at: string;
    };
  };
}
```

### 2. Webhook Receiver (`root-system-core/integrations/github/webhookReceiver.ts`)

Updated the event type parser to map `issue_comment` webhook events:

```typescript
const eventMap: Record<string, GitHubEventType> = {
  // ... other mappings
  'issue_comment': GitHubEventType.ISSUE_COMMENT,
  // ... other mappings
};
```

### 3. Webhook Listener (`root-system-core/integrations/github/webhookListener.ts`)

#### Added to Monitored Events

```typescript
monitoredEvents: [
  GitHubEventType.PUSH,
  GitHubEventType.PULL_REQUEST,
  GitHubEventType.ISSUE_COMMENT,  // ← Added
  GitHubEventType.MERGE,
  GitHubEventType.COMMIT
]
```

#### Implemented Handler Method

```typescript
async handleIssueCommentEvent(event: GitHubWebhookEvent): Promise<void> {
  // Logs comment information for retrieval
  governanceLogger.info('觸發評論已獲取', {
    issueNumber: issue?.number,
    commentId: comment?.id,
    commentUser: comment?.user?.login,
    isPullRequest: !!issue?.pull_request
  });
  
  // Triggers governance events if needed
}
```

#### Updated Event Router

```typescript
case GitHubEventType.ISSUE_COMMENT:
  await this.handleIssueCommentEvent(event);
  result.actions.push('handled_issue_comment');
  result.governanceTriggered = true;
  break;
```

### 4. Event Handler (`root-system-core/integrations/github/githubEventHandler.ts`)

#### Added to Supported Events

```typescript
protected supportedEventTypes = [
  'github:push',
  'github:pull_request',
  'github:pull_request_review',
  'github:issue_comment',  // ← Added
  'github:workflow_run',
  'github:check_run',
  'github:commit_comment'
];
```

#### Implemented Handler

```typescript
private async handleIssueCommentEvent(event: GitHubWebhookEvent): Promise<void> {
  // Extracts and logs trigger comment information
  governanceLogger.info('成功獲取觸發評論', {
    repository: event.repository.full_name,
    issue_number: issue?.number,
    comment_body: comment?.body?.substring(0, 200),
    comment_created_at: comment?.created_at
  });
  
  // Processes comment-based triggers
  // Can detect specific commands like /review, /test, etc.
}
```

## Usage

### Accessing Trigger Comment Information

When an `issue_comment` event is received, the system logs the following information:

- **Comment ID**: Unique identifier for the comment
- **Comment Body**: The full text of the comment
- **Comment User**: GitHub username of the commenter
- **Issue/PR Number**: The issue or PR where the comment was posted
- **Timestamp**: When the comment was created
- **Is PR Comment**: Boolean indicating if this is a PR comment vs issue comment

### Example Log Output

```
處理 Issue Comment 事件 {
  action: 'created',
  issue_number: 42,
  comment_id: 999,
  comment_user: 'developer123',
  is_pr_comment: true
}

成功獲取觸發評論 {
  repository: 'owner/repo',
  issue_number: 42,
  comment_body: '@copilot Please review this code',
  comment_created_at: '2025-11-06T06:58:00Z'
}
```

### Detecting Command Comments

The handler can be extended to detect specific commands in comments:

```typescript
const commentBody = comment?.body?.toLowerCase() || '';

if (commentBody.includes('@copilot')) {
  // Handle Copilot command
}

if (commentBody.startsWith('/review')) {
  // Trigger code review
}

if (commentBody.startsWith('/test')) {
  // Trigger tests
}
```

## Benefits

1. **✅ Comment-Triggered Automation**: Enable workflows triggered by specific comments
2. **✅ Agent Communication**: Allow GitHub Copilot agents to receive trigger comments
3. **✅ PR/Issue Interaction**: Support interactive commands on pull requests and issues
4. **✅ Audit Trail**: Log all comment-based triggers for compliance and debugging
5. **✅ Extensible**: Easy to add custom command detection and processing

## Testing

All implementation changes have been verified:

- ✅ ISSUE_COMMENT enum exists
- ✅ GitHubIssueCommentEvent interface defined
- ✅ Webhook receiver maps issue_comment events
- ✅ Webhook listener handles ISSUE_COMMENT events
- ✅ Event handler supports github:issue_comment
- ✅ Trigger comment retrieval is logged successfully

## Future Enhancements

Potential future improvements:

1. **Command Parser**: Implement a robust command parser for structured comments
2. **Permission Checking**: Verify commenter has appropriate permissions
3. **Rate Limiting**: Add rate limiting for comment-triggered actions
4. **Comment Templates**: Support for structured comment templates
5. **Reaction Support**: Add support for GitHub reactions as triggers

## Related Files

- `root-system-core/integrations/github/types.ts` - Type definitions
- `root-system-core/integrations/github/webhookReceiver.ts` - Webhook reception and parsing
- `root-system-core/integrations/github/webhookListener.ts` - Event monitoring and handling
- `root-system-core/integrations/github/githubEventHandler.ts` - High-level event processing

## References

- [GitHub Webhooks Documentation](https://docs.github.com/en/webhooks)
- [Issue Comment Event Payload](https://docs.github.com/en/webhooks/webhook-events-and-payloads#issue_comment)
