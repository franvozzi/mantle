/**
 * Core type definitions for AI Privacy Shield
 */

// Entity types detected by the engine
export type EntityType =
  | 'CREDIT_CARD'
  | 'SSN'
  | 'EMAIL'
  | 'PHONE'
  | 'IP_ADDRESS'
  | 'PERSON'
  | 'ADDRESS'
  | 'COMPANY'
  | 'DATE'
  | 'FINANCIAL';

// Detection result from the engine
export interface DetectedEntity {
  type: EntityType;
  value: string;
  start: number;
  end: number;
  confidence: number;
  token: string; // e.g., [PERSON_1]
}

// Message types for Content Script <-> Service Worker
export type MessageType =
  | 'ANALYZE_TEXT'
  | 'ANALYSIS_RESULT'
  | 'RESTORE_TOKENS'
  | 'RESTORE_RESULT'
  | 'UPDATE_CONFIG'
  | 'GET_STATS'
  | 'GET_ACTIVITY_LOG'
  | 'CLEAR_VAULT'
  | 'CLEAR_ACTIVITY_LOG'
  | 'SET_PROTECTION_ENABLED';

export interface Message<T = unknown> {
  type: MessageType;
  payload: T;
  timestamp: number;
}

// Vault entry for token storage
export interface VaultEntry {
  token: string;
  original: string;
  type: EntityType;
  createdAt: number;
}

// User configuration
export interface UserConfig {
  sensitivity: 'low' | 'medium' | 'high';
  enabledTypes: EntityType[];
  showNotifications: boolean;
  auditLogging: boolean;
}

// Extension statistics
export interface ShieldStats {
  totalInterceptions: number;
  entitiesProtected: Partial<Record<EntityType, number>>;
  lastActivity: number;
}

// Analysis result from background worker
export interface AnalysisResult {
  entities: DetectedEntity[];
  scrubbedText: string;
  processingTimeMs: number;
}
