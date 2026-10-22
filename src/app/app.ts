import {
  Component,
  inject,
  signal,
  viewChild,
  ElementRef,
  effect,
  HostListener,
} from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WorkspaceStore } from './workspace';
import { Ui } from './ui';
import { Icon } from './icon';
import { members, columns, labels, dateText } from './model';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, Icon],
  templateUrl: './app.html',
})
export class App {
  store = inject(WorkspaceStore);
  ui = inject(Ui);
  router = inject(Router);
  members = members;
  columns = columns;
  labels = labels;
  menu = signal(false);
  globalQuery = '';
  modal = viewChild<ElementRef<HTMLDialogElement>>('modal');
  main = viewChild<ElementRef<HTMLElement>>('main');
  searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  mobileButton = viewChild<ElementRef<HTMLButtonElement>>('mobileButton');
  mobile = signal(window.matchMedia('(max-width:760px)').matches);
  breadcrumb = signal('Visão geral');
  links = [
    { path: '/', label: 'Visão geral', icon: 'grid', exact: true },
    { path: '/projetos', label: 'Projetos', icon: 'folder', exact: false },
    { path: '/tarefas', label: 'Tarefas', icon: 'task', exact: false },
    { path: '/atividade', label: 'Atividade', icon: 'activity', exact: false },
  ];
  constructor() {
    effect(() => {
      if (this.menu())
        queueMicrotask(() => document.querySelector<HTMLElement>('.sidebar .brand')?.focus());
    });
    effect(() => {
      const mode = this.ui.mode();
      const dialog = this.modal()?.nativeElement;
      if (!dialog) return;
      queueMicrotask(() => {
        if (mode && !dialog.open) dialog.showModal();
        else if (mode && dialog.open) dialog.querySelector<HTMLElement>('button')?.focus();
        if (!mode && dialog.open) dialog.close();
      });
    });
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.menu.set(false);
        const path = this.router.url;
        this.breadcrumb.set(
          path.startsWith('/projetos/')
            ? 'Quadro do projeto'
            : path.startsWith('/projetos')
              ? 'Projetos'
              : path.startsWith('/tarefas')
                ? 'Tarefas'
                : path.startsWith('/atividade')
                  ? 'Atividade'
                  : 'Visão geral',
        );
        setTimeout(() => this.main()?.nativeElement.focus(), 0);
      });
  }
  @HostListener('window:resize') resize() {
    this.mobile.set(window.matchMedia('(max-width:760px)').matches);
    if (!this.mobile()) this.menu.set(false);
  }
  @HostListener('document:keydown', ['$event']) key(event: KeyboardEvent) {
    if (event.key === 'Tab' && this.menu() && !this.ui.mode()) {
      const items = Array.from(
        document.querySelectorAll<HTMLElement>('.sidebar a, .sidebar button'),
      ).filter((el) => el.offsetParent !== null);
      const first = items[0],
        last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    if (event.key === 'Escape' && this.menu()) {
      this.menu.set(false);
      this.mobileButton()?.nativeElement.focus();
    }
    if (
      event.key === '/' &&
      !this.ui.mode() &&
      !this.menu() &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes((event.target as HTMLElement).tagName)
    ) {
      event.preventDefault();
      this.searchInput()?.nativeElement.focus();
    }
  }
  search() {
    this.router.navigate(['/tarefas'], {
      queryParams: this.globalQuery.trim() ? { q: this.globalQuery.trim() } : {},
    });
  }
  closed() {
    this.ui.close();
    queueMicrotask(() => {
      if (this.ui.trigger?.isConnected) this.ui.trigger.focus();
      else this.main()?.nativeElement.focus();
    });
  }
  backdrop(event: MouseEvent) {
    const dialog = this.modal()?.nativeElement;
    if (event.target === dialog && dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        this.ui.close();
    }
  }
  deleteTask() {
    const task = this.ui.task;
    this.ui.ask(
      'Excluir esta tarefa?',
      `“${task.title}” e seus comentários serão removidos deste workspace local.`,
      () => this.store.deleteTask(task.id),
    );
  }
  deleteProject() {
    const project = this.ui.project;
    const count = this.store.tasks().filter((t) => t.projectId === project.id).length;
    this.ui.ask(
      'Excluir projeto e tarefas?',
      `“${project.name}” e suas ${count} tarefas serão removidos apenas deste dispositivo.`,
      () => this.store.deleteProject(project.id),
    );
  }
  reset() {
    this.ui.ask(
      'Restaurar o exemplo?',
      'Projetos, tarefas, comentários e atividades locais serão substituídos pelos dados iniciais de demonstração.',
      () => this.store.reset(),
    );
  }
  member = (id: string) => members.find((m) => m.id === id)!;
  commentTime = (date: string) =>
    new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  dateText = dateText;
  checkDone() {
    return this.ui.task.checklist.filter((i) => i.done).length;
  }
}
