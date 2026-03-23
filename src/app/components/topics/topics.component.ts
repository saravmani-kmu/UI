import { Component, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { TopicSummary, TopicNote } from '../../models/models';

@Component({
  selector: 'app-topics',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './topics.component.html',
  styleUrl: './topics.component.css',
})
export class TopicsComponent implements OnInit {
  topics = signal<TopicSummary[]>([]);
  selectedTopic = signal<string | null>(null);
  notes = signal<TopicNote[]>([]);
  searchQuery = signal('');
  loading = signal(false);
  notesLoading = signal(false);
  searching = signal(false);

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadTopics();
  }

  loadTopics() {
    this.loading.set(true);
    this.api.listTopics().subscribe({
      next: (topics) => {
        this.topics.set(topics);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  selectTopic(topic: string) {
    this.selectedTopic.set(topic);
    this.searchQuery.set('');
    this.loadNotes(topic);
  }

  loadNotes(topic: string) {
    this.notesLoading.set(true);
    this.api.getTopicNotes(topic).subscribe({
      next: (notes) => {
        this.notes.set(notes);
        this.notesLoading.set(false);
      },
      error: () => this.notesLoading.set(false),
    });
  }

  searchNotes() {
    const topic = this.selectedTopic();
    const query = this.searchQuery().trim();
    if (!topic || !query) return;

    this.searching.set(true);
    this.api.searchTopicNotes(topic, query).subscribe({
      next: (notes) => {
        this.notes.set(notes);
        this.searching.set(false);
      },
      error: () => this.searching.set(false),
    });
  }

  clearSearch() {
    this.searchQuery.set('');
    const topic = this.selectedTopic();
    if (topic) this.loadNotes(topic);
  }

  onSearchKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.searchNotes();
    }
  }
}
