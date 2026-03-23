import { Component, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SessionInfo, SessionDetail, MessageInfo } from '../../models/models';

@Component({
  selector: 'app-sessions',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './sessions.component.html',
  styleUrl: './sessions.component.css',
})
export class SessionsComponent implements OnInit {
  sessions = signal<SessionInfo[]>([]);
  selectedSession = signal<SessionDetail | null>(null);
  filterTopic = signal('');
  loading = signal(false);
  detailLoading = signal(false);
  summarizing = signal<string | null>(null);

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.loadSessions();
  }

  loadSessions() {
    this.loading.set(true);
    const topic = this.filterTopic().trim() || undefined;
    this.api.listSessions(topic).subscribe({
      next: (sessions) => {
        this.sessions.set(sessions);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  selectSession(session: SessionInfo) {
    this.detailLoading.set(true);
    this.api.getSession(session.session_id).subscribe({
      next: (detail) => {
        this.selectedSession.set(detail);
        this.detailLoading.set(false);
      },
      error: () => this.detailLoading.set(false),
    });
  }

  deleteSession(sessionId: string, event: Event) {
    event.stopPropagation();
    if (!confirm('Delete this session? This cannot be undone.')) return;
    this.api.deleteSession(sessionId).subscribe({
      next: () => {
        if (this.selectedSession()?.session_id === sessionId) {
          this.selectedSession.set(null);
        }
        this.loadSessions();
      },
    });
  }

  summarizeSession(sessionId: string, event: Event) {
    event.stopPropagation();
    this.summarizing.set(sessionId);
    this.api.summarizeSession(sessionId).subscribe({
      next: (res) => {
        this.summarizing.set(null);
        alert(`✅ ${res.message} (${res.notes_saved} notes saved)`);
      },
      error: () => this.summarizing.set(null),
    });
  }

  continueInChat(session: SessionDetail) {
    this.router.navigate(['/'], {
      queryParams: {
        session_id: session.session_id,
        topic: session.topic,
      },
    });
  }

  onFilterChange() {
    this.loadSessions();
  }
}
