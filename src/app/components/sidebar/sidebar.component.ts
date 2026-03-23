import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  collapsed = signal(false);

  navItems = [
    { path: '/', label: 'Chat', icon: '💬', exact: true },
    { path: '/sessions', label: 'Sessions', icon: '📋', exact: false },
    { path: '/topics', label: 'Topics', icon: '📚', exact: false },
  ];

  toggleCollapsed() {
    this.collapsed.update(v => !v);
  }
}
