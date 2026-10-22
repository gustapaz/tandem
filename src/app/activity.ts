import { Component, inject, signal, computed } from '@angular/core';
import { WorkspaceStore } from './workspace';
import { Ui } from './ui';
import { Icon } from './icon';
@Component({
  standalone: true,
  imports: [Icon],
  template: `<div class="page-heading">
      <div>
        <p class="eyebrow">O CAMINHO QUE A GENTE CONSTRÓI</p>
        <h1>Pequenos movimentos<span class="title-dot">.</span></h1>
        <p>O histórico das ideias que avançam no seu workspace.</p>
      </div>
      <span class="demo-tag">Atividade local · pessoas fictícias</span>
    </div>
    <div class="activity-tabs" role="group" aria-label="Filtrar atividade">
      @for (tab of tabs; track tab.id) {
        <button [attr.aria-pressed]="filter() === tab.id" (click)="filter.set(tab.id)">
          {{ tab.name }}
        </button>
      }
    </div>
    <section class="panel activity-panel">
      <div class="panel-heading">
        <div>
          <h2>Na linha do tempo</h2>
          <p>{{ filtered().length }} registros na seleção.</p>
        </div>
        <span class="avatar small" style="background:#dedcf8">AC</span>
      </div>
      <ol class="activity-list">
        @for (item of filtered(); track item.id) {
          <li>
            <span class="activity-icon" [attr.data-kind]="item.kind"
              ><td-icon
                [name]="
                  item.kind === 'comment'
                    ? 'message'
                    : item.kind === 'project'
                      ? 'folder'
                      : item.kind === 'delete'
                        ? 'trash'
                        : 'check'
                "
                [size]="16"
            /></span>
            <div>
              <p>{{ item.text }}</p>
              <span>{{ projectName(item.projectId) }} · {{ time(item.created) }}</span>
            </div>
            @if (hasTask(item.taskId)) {
              <button class="text-link" (click)="ui.editTask(item.taskId)">
                Ver tarefa <td-icon name="arrow" [size]="15" />
              </button>
            }
          </li>
        } @empty {
          <li class="small-empty">
            <td-icon name="activity" [size]="30" />
            <p>Nenhuma atividade deste tipo ainda.</p>
          </li>
        }
      </ol>
    </section>`,
})
export class ActivityPage {
  store = inject(WorkspaceStore);
  ui = inject(Ui);
  filter = signal('all');
  tabs = [
    { id: 'all', name: 'Tudo' },
    { id: 'status', name: 'Movimentações' },
    { id: 'comment', name: 'Comentários' },
    { id: 'project', name: 'Projetos' },
  ];
  filtered = computed(() =>
    this.store.activity().filter((a) => this.filter() === 'all' || a.kind === this.filter()),
  );
  projectName = (id: string) => this.store.projects().find((p) => p.id === id)?.name || 'Workspace';
  hasTask = (id: string) => this.store.tasks().some((t) => t.id === id);
  time = (date: string) =>
    new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
}
