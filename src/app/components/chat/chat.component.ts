import { Component, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { ChatResponse, MessageInfo } from '../../models/models';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.css',
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  topic = signal('');
  message = signal('');
  sessionId = signal<string | null>(null);
  messages = signal<ChatMessage[]>([]);
  loading = signal(false);
  currentTopic = signal('');
  private shouldScroll = false;

  constructor(private api: ApiService) {}

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  sendMessage() {
    const topicVal = this.topic().trim();
    const messageVal = this.message().trim();
    if (!topicVal || !messageVal) return;

    // Add user message
    this.messages.update(msgs => [
      ...msgs,
      { role: 'user' as const, content: messageVal, timestamp: new Date() },
    ]);
    this.shouldScroll = true;

    const request = {
      topic: topicVal,
      message: messageVal,
      session_id: this.sessionId() || undefined,
    };

    this.message.set('');
    this.loading.set(true);
    this.currentTopic.set(topicVal);

    this.api.chat(request).subscribe({
      next: (res: ChatResponse) => {
        this.sessionId.set(res.session_id);
        this.messages.update(msgs => [
          ...msgs,
          { role: 'assistant' as const, content: res.reply, timestamp: new Date() },
        ]);
        this.shouldScroll = true;
        this.loading.set(false);
      },
      error: (err) => {
        this.messages.update(msgs => [
          ...msgs,
          {
            role: 'assistant' as const,
            content: `⚠️ Error: ${err.error?.detail || err.message || 'Something went wrong.'}`,
            timestamp: new Date(),
          },
        ]);
        this.shouldScroll = true;
        this.loading.set(false);
      },
    });
  }

  newSession() {
    this.sessionId.set(null);
    this.messages.set([]);
    this.currentTopic.set('');
    this.topic.set('');
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  formatContent(content: string): string {
    // Basic markdown-like formatting
    let html = content
      // Code blocks
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
      // Inline code
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      // Bold
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      // Italic
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      // Line breaks
      .replace(/\n/g, '<br>');
    return html;
  }

  private scrollToBottom() {
    try {
      const el = this.messagesContainer?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    } catch {}
  }
}
