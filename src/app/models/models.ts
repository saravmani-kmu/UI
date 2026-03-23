/**
 * TypeScript interfaces matching the FastAPI Pydantic schemas.
 */

// ── Request Models ─────────────────────────────────────────────────────────────

export interface ChatRequest {
  topic: string;
  message: string;
  session_id?: string | null;
}

// ── Response Models ────────────────────────────────────────────────────────────

export interface ChatResponse {
  session_id: string;
  topic: string;
  reply: string;
}

export interface MessageInfo {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SessionInfo {
  session_id: string;
  topic: string;
  created_at: string;
  message_count: number;
}

export interface SessionDetail {
  session_id: string;
  topic: string;
  created_at: string;
  messages: MessageInfo[];
}

export interface TopicSummary {
  topic: string;
  note_count: number;
}

export interface TopicNote {
  note_id: string;
  topic: string;
  content: string;
  created_at: string;
}

export interface SummarizeResponse {
  session_id: string;
  topic: string;
  notes_saved: number;
  message: string;
}

export interface HealthResponse {
  status: string;
  llm_provider: string;
  version: string;
}
