import { Routes } from '@angular/router';
import { ChatComponent } from './components/chat/chat.component';
import { SessionsComponent } from './components/sessions/sessions.component';
import { TopicsComponent } from './components/topics/topics.component';

export const routes: Routes = [
  { path: '', component: ChatComponent },
  { path: 'sessions', component: SessionsComponent },
  { path: 'topics', component: TopicsComponent },
  { path: '**', redirectTo: '' },
];
