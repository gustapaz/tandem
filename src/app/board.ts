import { Component, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CdkDropListGroup, CdkDropList, CdkDrag, CdkDragDrop } from '@angular/cdk/drag-drop';
import { WorkspaceStore } from './workspace';
import { Ui } from './ui';
import { Icon } from './icon';
import { TaskCard } from './task-card';
import { columns, members, filterTasks, progress, dateText } from './model';
import type { Task, Status } from './model';
@Component({
  standalone: true,
  imports: [RouterLink, FormsModule, Icon, TaskCard, CdkDropListGroup, CdkDropList, CdkDrag],
  template: `@if (project(); as project) {
      <a routerLink="/projetos" class="back-link"
        ><td-icon name="arrow" [size]="14" />Todos os projetos</a
      >
      <div class="board-heading">
        <div class="board-project-icon" [style.--project-color]="project.color">
          {{ project.symbol }}
        </div>
        <div>
          <p class="eyebrow">ESTÚDIO CRIATIVO / PROJETOS</p>
          <h1>{{ project.name }}</h1>
          <p>{{ project.description }}</p>
        </div>
        <button
          class="icon-button board-edit"
          aria-label="Editar projeto"
          (click)="ui.editProject(project.id)"
        >
          <td-icon name="edit" [size]="18" />
        </button>
      </div>
      <div class="project-overview">
        <div class="mini-progress">
          <span>{{ percent() }}% concluído</span>
          <div class="progress-bar">
            <span [style.width.%]="percent()" [style.background]="project.color"></span>
          </div>
          <span>{{ all().length }} tarefas</span>
        </div>
        <span class="project-due"
          ><td-icon name="calendar" [size]="15" />Entrega: {{ dateText(project.due) }}</span
        >
        <div class="avatar-stack">
          @for (member of members; track member.id) {
            <span class="avatar small" [style.background]="member.color" [title]="member.name">{{
              member.initials
            }}</span>
          }
        </div>
      </div>
      <div class="board-toolbar">
        <div class="view-switch" role="group" aria-label="Visualização das tarefas">
          <button [attr.aria-pressed]="view() === 'board'" (click)="view.set('board')">
            <td-icon name="board" [size]="16" />Quadro</button
          ><button [attr.aria-pressed]="view() === 'list'" (click)="view.set('list')">
            <td-icon name="list" [size]="16" />Lista
          </button>
        </div>
        <span class="toolbar-spacer"></span
        ><button class="button primary" (click)="ui.newTask(project.id)">
          <td-icon name="plus" [size]="16" />Nova tarefa
        </button>
      </div>
      <div class="task-filters">
        <label class="search-inline"
          ><td-icon name="search" [size]="16" /><span class="sr-only">Buscar no projeto</span
          ><input
            type="search"
            [ngModel]="query()"
            (ngModelChange)="query.set($event)"
            placeholder="Buscar no projeto" /></label
        ><label
          ><span class="sr-only">Responsável</span
          ><select [ngModel]="assignee()" (ngModelChange)="assignee.set($event)">
            <option value="">Todos os responsáveis</option>
            @for (member of members; track member.id) {
              <option [value]="member.id">{{ member.name }}</option>
            }
          </select></label
        ><label
          ><span class="sr-only">Prioridade</span
          ><select [ngModel]="priority()" (ngModelChange)="priority.set($event)">
            <option value="">Todas as prioridades</option>
            <option value="alta">Alta</option>
            <option value="media">Média</option>
            <option value="baixa">Baixa</option>
          </select></label
        >
        @if (query() || assignee() || priority()) {
          <button class="text-link" (click)="clear()">
            Limpar <td-icon name="close" [size]="13" />
          </button>
        }
        <span class="filter-count" role="status">{{ filtered().length }} tarefas</span>
      </div>
      @if (view() === 'board') {
        <p class="board-help">
          Arraste pelo ícone de pontos. Para usar o teclado, abra a tarefa e altere a situação.
        </p>
        <div class="kanban-board" cdkDropListGroup>
          @for (column of columns; track column.id) {
            <section class="kanban-column" [attr.aria-label]="column.name">
              <div class="column-heading">
                <span
                  ><i [style.background]="column.color"></i>{{ column.name
                  }}<small>{{ columnTasks(column.id).length }}</small></span
                ><button
                  class="icon-button"
                  [attr.aria-label]="'Adicionar tarefa em ' + column.name"
                  (click)="ui.newTask(project.id, column.id)"
                >
                  <td-icon name="plus" [size]="17" />
                </button>
              </div>
              <div
                class="kanban-drop"
                cdkDropList
                [cdkDropListData]="columnTasks(column.id)"
                (cdkDropListDropped)="drop($event, column.id)"
              >
                @for (task of columnTasks(column.id); track task.id) {
                  <div cdkDrag [cdkDragData]="task" [cdkDragStartDelay]="{ touch: 180, mouse: 0 }">
                    <td-task-card [task]="task" />
                  </div>
                }
                <button class="add-card" (click)="ui.newTask(project.id, column.id)">
                  <td-icon name="plus" [size]="15" />Adicionar tarefa
                </button>
              </div>
            </section>
          }
        </div>
      } @else {
        <div class="task-table-wrap" role="region" aria-label="Lista de tarefas" tabindex="0">
          <table class="task-table">
            <thead>
              <tr>
                <th>Tarefa</th>
                <th>Situação</th>
                <th>Responsável</th>
                <th>Prazo</th>
              </tr>
            </thead>
            <tbody>
              @for (task of filtered(); track task.id) {
                <tr>
                  <td>
                    <button class="table-task-title" (click)="ui.editTask(task.id)">
                      {{ task.title }}</button
                    ><small>{{ task.id }} · {{ task.label }}</small>
                  </td>
                  <td>
                    <select
                      [attr.aria-label]="'Situação de ' + task.title"
                      [ngModel]="task.status"
                      (ngModelChange)="store.moveTask(task.id, $event)"
                    >
                      @for (col of columns; track col.id) {
                        <option [value]="col.id">{{ col.name }}</option>
                      }
                    </select>
                  </td>
                  <td>
                    <span class="table-person"
                      ><span class="avatar tiny" [style.background]="member(task.assignee).color">{{
                        member(task.assignee).initials
                      }}</span
                      >{{ member(task.assignee).name }}</span
                    >
                  </td>
                  <td>{{ dateText(task.due) }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="table-empty">Nenhuma tarefa para estes filtros.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    } @else {
      <div class="empty-state">
        <td-icon name="folder" [size]="35" />
        <h1>Esse projeto não está por aqui.</h1>
        <p>Ele pode ter sido excluído deste workspace.</p>
        <a class="button primary" routerLink="/projetos">Voltar aos projetos</a>
      </div>
    }`,
})
export class Board {
  store = inject(WorkspaceStore);
  ui = inject(Ui);
  route = inject(ActivatedRoute);
  id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') || '')), {
    initialValue: '',
  });
  project = computed(() => this.store.projects().find((p) => p.id === this.id()));
  query = signal('');
  assignee = signal('');
  priority = signal('');
  view = signal('board');
  members = members;
  columns = columns;
  dateText = dateText;
  all = computed(() => this.store.tasks().filter((t) => t.projectId === this.id()));
  percent = computed(() => progress(this.all()));
  filtered = computed(() =>
    filterTasks(this.all(), this.query(), this.assignee(), this.priority()).sort(
      (a, b) => a.order - b.order,
    ),
  );
  columnTasks = (status: Status) => this.filtered().filter((t) => t.status === status);
  member = (id: string) => members.find((m) => m.id === id)!;
  clear() {
    this.query.set('');
    this.assignee.set('');
    this.priority.set('');
  }
  drop(event: CdkDragDrop<Task[]>, status: Status) {
    const visible = event.container.data
      .filter((t) => t.id !== event.item.data.id)
      .map((t) => t.id);
    this.store.moveTask(event.item.data.id, status, visible, event.currentIndex);
  }
}
