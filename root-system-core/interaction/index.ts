/**
 * Interaction Module Exports
 * UI components, hooks, and communication channels
 */

// React Hooks
export * from './hooks/useGovernanceArchitect';
// Temporarily commented out due to JSX in .ts file
// export * from './hooks/useGovernanceSections';

// UI Components
export * from './ui/governanceDashboard';
// Temporarily commented out due to governanceMeta dependency
// export * from './ui/governancePromptPanel';

// Prompt Components
// Temporarily commented out due to governanceMeta dependency
// export { EnhancedGovernancePrompt } from './prompts/EnhancedGovernancePrompt';

// Communication Channels
export * from './channels/RestChannel';
export * from './channels/SSEChannel';
export * from './channels/WebSocketChannel';
export * from './channels/governanceChannel';
