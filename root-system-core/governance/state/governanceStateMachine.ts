/**
 * Governance State Machine
 * Auto-evolving state management for governance platform
 *
 * This is NOT controlled by user commands
 * State transitions are driven by:
 * - Configuration changes
 * - Event streams
 * - Policy evaluation
 * - Self-healing triggers
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { systemMetrics } from '../../observability/metricsCollector'; // TODO: Check if this import is used
import { governanceAuditSystem } from '../audit/auditLogger';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * Governance System States
 */
export enum GovernanceState {
  UNINITIALIZED = 'uninitialized',
  INITIALIZING = 'initializing',
  IDLE = 'idle',
  MONITORING = 'monitoring',
  ANALYZING = 'analyzing',
  EVOLVING = 'evolving',
  HEALING = 'healing',
  VALIDATING = 'validating',
  ERROR = 'error',
  SUSPENDED = 'suspended',
}

/**
 * State Transition Events
 * Triggered by configuration/events, NOT user commands
 */
export enum StateTransitionEvent {
  INIT_REQUESTED = 'init_requested',
  INIT_COMPLETED = 'init_completed',
  CONFIG_CHANGED = 'config_changed',
  EVENT_DETECTED = 'event_detected',
  ISSUE_DETECTED = 'issue_detected',
  EVOLUTION_TRIGGERED = 'evolution_triggered',
  HEALING_TRIGGERED = 'healing_triggered',
  VALIDATION_REQUIRED = 'validation_required',
  OPERATION_COMPLETED = 'operation_completed',
  ERROR_OCCURRED = 'error_occurred',
  RECOVERY_COMPLETED = 'recovery_completed',
  SUSPEND_REQUESTED = 'suspend_requested',
}

/**
 * State Transition
 */
export interface StateTransition {
  from: GovernanceState;
  to: GovernanceState;
  event: StateTransitionEvent;
  timestamp: number;
  metadata?: Record<string, any>;
}

/**
 * State Machine Configuration
 */
interface StateMachineConfig {
  allowedTransitions: Map<GovernanceState, Map<StateTransitionEvent, GovernanceState>>;
  autoTransitions: Map<GovernanceState, { event: StateTransitionEvent; delay: number }[]>;
}

/**
 * Governance State Machine
 * Manages auto-evolving system state
 */
export class GovernanceStateMachine {
  private currentState: GovernanceState = GovernanceState.UNINITIALIZED;
  private transitionHistory: StateTransition[] = [];
  private config: StateMachineConfig;
  private autoTransitionTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    this.config = this.initializeConfig();
    governanceLogger.info('Governance state machine initialized');
  }

  /**
   * Initialize state machine configuration
   */
  private initializeConfig(): StateMachineConfig {
    const allowedTransitions = new Map<
      GovernanceState,
      Map<StateTransitionEvent, GovernanceState>
    >();

    // Define allowed state transitions
    allowedTransitions.set(
      GovernanceState.UNINITIALIZED,
      new Map([[StateTransitionEvent.INIT_REQUESTED, GovernanceState.INITIALIZING]])
    );

    allowedTransitions.set(
      GovernanceState.INITIALIZING,
      new Map([
        [StateTransitionEvent.INIT_COMPLETED, GovernanceState.IDLE],
        [StateTransitionEvent.ERROR_OCCURRED, GovernanceState.ERROR],
      ])
    );

    allowedTransitions.set(
      GovernanceState.IDLE,
      new Map([
        [StateTransitionEvent.CONFIG_CHANGED, GovernanceState.MONITORING],
        [StateTransitionEvent.EVENT_DETECTED, GovernanceState.MONITORING],
        [StateTransitionEvent.SUSPEND_REQUESTED, GovernanceState.SUSPENDED],
      ])
    );

    allowedTransitions.set(
      GovernanceState.MONITORING,
      new Map([
        [StateTransitionEvent.ISSUE_DETECTED, GovernanceState.ANALYZING],
        [StateTransitionEvent.OPERATION_COMPLETED, GovernanceState.IDLE],
      ])
    );

    allowedTransitions.set(
      GovernanceState.ANALYZING,
      new Map([
        [StateTransitionEvent.EVOLUTION_TRIGGERED, GovernanceState.EVOLVING],
        [StateTransitionEvent.HEALING_TRIGGERED, GovernanceState.HEALING],
        [StateTransitionEvent.VALIDATION_REQUIRED, GovernanceState.VALIDATING],
        [StateTransitionEvent.OPERATION_COMPLETED, GovernanceState.IDLE],
      ])
    );

    allowedTransitions.set(
      GovernanceState.EVOLVING,
      new Map([
        [StateTransitionEvent.VALIDATION_REQUIRED, GovernanceState.VALIDATING],
        [StateTransitionEvent.OPERATION_COMPLETED, GovernanceState.IDLE],
        [StateTransitionEvent.ERROR_OCCURRED, GovernanceState.ERROR],
      ])
    );

    allowedTransitions.set(
      GovernanceState.HEALING,
      new Map([
        [StateTransitionEvent.VALIDATION_REQUIRED, GovernanceState.VALIDATING],
        [StateTransitionEvent.OPERATION_COMPLETED, GovernanceState.IDLE],
        [StateTransitionEvent.ERROR_OCCURRED, GovernanceState.ERROR],
      ])
    );

    allowedTransitions.set(
      GovernanceState.VALIDATING,
      new Map([
        [StateTransitionEvent.OPERATION_COMPLETED, GovernanceState.IDLE],
        [StateTransitionEvent.ISSUE_DETECTED, GovernanceState.ANALYZING],
        [StateTransitionEvent.ERROR_OCCURRED, GovernanceState.ERROR],
      ])
    );

    allowedTransitions.set(
      GovernanceState.ERROR,
      new Map([
        [StateTransitionEvent.RECOVERY_COMPLETED, GovernanceState.IDLE],
        [StateTransitionEvent.SUSPEND_REQUESTED, GovernanceState.SUSPENDED],
      ])
    );

    allowedTransitions.set(
      GovernanceState.SUSPENDED,
      new Map([[StateTransitionEvent.INIT_REQUESTED, GovernanceState.INITIALIZING]])
    );

    // Define auto-transitions (time-based)
    const autoTransitions = new Map<
      GovernanceState,
      { event: StateTransitionEvent; delay: number }[]
    >();

    autoTransitions.set(GovernanceState.MONITORING, [
      { event: StateTransitionEvent.OPERATION_COMPLETED, delay: 60000 }, // 1 minute
    ]);

    return {
      allowedTransitions,
      autoTransitions,
    };
  }

  /**
   * Transition state
   * Triggered by events, NOT user commands
   */
  async transition(event: StateTransitionEvent, metadata?: Record<string, any>): Promise<boolean> {
    const allowedStates = this.config.allowedTransitions.get(this.currentState);

    if (!allowedStates) {
      governanceLogger.error('No transitions defined for current state', {
        currentState: this.currentState,
        event,
      });
      return false;
    }

    const nextState = allowedStates.get(event);

    if (!nextState) {
      governanceLogger.warn('Invalid state transition', {
        from: this.currentState,
        event,
        metadata,
      });
      return false;
    }

    const transition: StateTransition = {
      from: this.currentState,
      to: nextState,
      event,
      timestamp: Date.now(),
      metadata,
    };

    governanceLogger.info('State transition', {
      from: this.currentState,
      to: nextState,
      event,
    });

    // Update state
    this.currentState = nextState;
    this.transitionHistory.push(transition);

    // Record metrics
    systemMetrics.recordValue('state_transition', 1, {
      from: transition.from,
      to: transition.to,
      event,
    });

    // Record audit event
    governanceAuditSystem.recordEvent({
      type: governanceAuditSystem.AuditEventType.SYSTEM_EVOLUTION,
      severity: governanceAuditSystem.AuditSeverity.LOW,
      source: 'state-machine',
      action: 'state_transition',
      resource: 'governance-platform',
      outcome: 'success',
      details: transition,
    });

    // Set up auto-transitions for new state
    this.setupAutoTransitions(nextState);

    return true;
  }

  /**
   * Setup auto-transitions for a state
   */
  private setupAutoTransitions(state: GovernanceState): void {
    // Clear existing auto-transitions
    this.autoTransitionTimers.forEach(timer => clearTimeout(timer));
    this.autoTransitionTimers.clear();

    // Setup new auto-transitions
    const autoTransitions = this.config.autoTransitions.get(state);
    if (!autoTransitions) {
      return;
    }

    autoTransitions.forEach((autoTransition, index) => {
      const timer = setTimeout(() => {
        this.transition(autoTransition.event, {
          source: 'auto-transition',
          originalState: state,
        });
      }, autoTransition.delay);

      this.autoTransitionTimers.set(`${state}-${index}`, timer);
    });
  }

  /**
   * Get current state
   */
  getCurrentState(): GovernanceState {
    return this.currentState;
  }

  /**
   * Get transition history
   */
  getTransitionHistory(limit?: number): StateTransition[] {
    if (limit) {
      return this.transitionHistory.slice(-limit);
    }
    return [...this.transitionHistory];
  }

  /**
   * Check if transition is allowed
   */
  isTransitionAllowed(event: StateTransitionEvent): boolean {
    const allowedStates = this.config.allowedTransitions.get(this.currentState);
    if (!allowedStates) {
      return false;
    }
    return allowedStates.has(event);
  }

  /**
   * Get allowed transitions for current state
   */
  getAllowedTransitions(): StateTransitionEvent[] {
    const allowedStates = this.config.allowedTransitions.get(this.currentState);
    if (!allowedStates) {
      return [];
    }
    return Array.from(allowedStates.keys());
  }

  /**
   * Get state machine status
   */
  getStatus(): {
    currentState: GovernanceState;
    allowedTransitions: StateTransitionEvent[];
    transitionCount: number;
    autoTransitionsActive: number;
  } {
    return {
      currentState: this.currentState,
      allowedTransitions: this.getAllowedTransitions(),
      transitionCount: this.transitionHistory.length,
      autoTransitionsActive: this.autoTransitionTimers.size,
    };
  }

  /**
   * Reset state machine (for maintenance)
   */
  reset(): void {
    governanceLogger.warn('Resetting state machine');

    this.autoTransitionTimers.forEach(timer => clearTimeout(timer));
    this.autoTransitionTimers.clear();

    this.currentState = GovernanceState.UNINITIALIZED;

    governanceAuditSystem.recordEvent({
      type: governanceAuditSystem.AuditEventType.SYSTEM_EVOLUTION,
      severity: governanceAuditSystem.AuditSeverity.MEDIUM,
      source: 'state-machine',
      action: 'state_machine_reset',
      resource: 'governance-platform',
      outcome: 'success',
      details: {
        previousTransitionCount: this.transitionHistory.length,
      },
    });
  }
}

// Global state machine instance
export const governanceStateMachine = new GovernanceStateMachine();
