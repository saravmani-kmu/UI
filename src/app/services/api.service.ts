import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ChatRequest,
  ChatResponse,
  SessionInfo,
  SessionDetail,
  TopicSummary,
  TopicNote,
  SummarizeResponse,
  HealthResponse,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = '/api';

  constructor(private http: HttpClient) {}

  // ── Chat ──────────────────────────────────────────────────────────────────

  chat(request: ChatRequest): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(`${this.baseUrl}/chat`, request);
  }

  // ── Sessions ──────────────────────────────────────────────────────────────

  listSessions(topic?: string): Observable<SessionInfo[]> {
    let params = new HttpParams();
    if (topic) {
      params = params.set('topic', topic);
    }
    return this.http.get<SessionInfo[]>(`${this.baseUrl}/sessions`, { params });
  }

  getSession(sessionId: string): Observable<SessionDetail> {
    return this.http.get<SessionDetail>(`${this.baseUrl}/sessions/${sessionId}`);
  }

  deleteSession(sessionId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/sessions/${sessionId}`);
  }

  summarizeSession(sessionId: string): Observable<SummarizeResponse> {
    return this.http.post<SummarizeResponse>(
      `${this.baseUrl}/sessions/${sessionId}/summarize`,
      {}
    );
  }

  // ── Topics & Notes ────────────────────────────────────────────────────────

  listTopics(): Observable<TopicSummary[]> {
    return this.http.get<TopicSummary[]>(`${this.baseUrl}/topics`);
  }

  getTopicNotes(topic: string): Observable<TopicNote[]> {
    return this.http.get<TopicNote[]>(`${this.baseUrl}/topics/${encodeURIComponent(topic)}/notes`);
  }

  searchTopicNotes(topic: string, query: string): Observable<TopicNote[]> {
    const params = new HttpParams().set('query', query);
    return this.http.post<TopicNote[]>(
      `${this.baseUrl}/topics/${encodeURIComponent(topic)}/search`,
      {},
      { params }
    );
  }

  // ── Health ────────────────────────────────────────────────────────────────

  healthCheck(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(`${this.baseUrl}/health`);
  }
}
