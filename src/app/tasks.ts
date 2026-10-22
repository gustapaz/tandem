import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { WorkspaceStore } from './workspace';
import { Ui } from './ui';
import { Icon } from './icon';
import { members, columns, filterTasks, dateText, overdue } from './model';
@Component({
  standalone: true,
  imports: [FormsModule, Icon],
  template: `<div class="page-heading">
      <div>
        <p class="eyebrow">CLAREZA PARA O PRÓXIMO PASSO</p>
        <h1>Cada tarefa, um avanço<span class="title-dot">.</span></h1>
        <p>Encontre o que importa e organize o que vem depois.</p>
      </div>
      <button class="button primary" (click)="ui.newTask()">
        <td-icon name="plus" [size]="17" />Nova tarefa
      </button>
    </div>
    @if (routeQuery()) {
      <div class="search-result-banner">
        <td-icon name="search" [size]="19" />Resultados para “{{ routeQuery() }}”
      </div>
    }
    <div class="task-filters all-task-filters">
      <label class="search-inline"
        ><td-icon name="search" [size]="16" /><span class="sr-only">Filtrar tarefas</span
        ><input
          type="search"
          [ngModel]="query()"
          (ngModelChange)="query.set($event)"
          placeholder="Filtrar esta lista" /></label
      ><label
        ><span class="sr-only">Projeto</span
        ><select [ngModel]="project()" (ngModelChange)="project.set($event)">
          <option value="">Todos os projetos</option>
          @for (p of store.projects(); track p.id) {
            <option [value]="p.id">{{ p.name }}</option>
          }
        </select></label
      ><label
        ><span class="sr-only">Responsável</span
        ><select [ngModel]="person()" (ngModelChange)="person.set($event)">
          <option value="">Todos os responsáveis</option>
          @for (m of members; track m.id) {
            <option [value]="m.id">{{ m.name }}</option>
          }
        </select></label
      ><label
        ><span class="sr-only">Situação</span
        ><select [ngModel]="status()" (ngModelChange)="status.set($event)">
          <option value="">Todas as situações</option>
          @for (c of columns; track c.id) {
            <option [value]="c.id">{{ c.name }}</option>
          }
        </select></label
      >
    </div>
    <div class="task-list-controls">
      <label class="mine-toggle"
        ><input type="checkbox" [ngModel]="mine()" (ngModelChange)="mine.set($event)" />Somente
        minhas tarefas</label
      ><span role="status"
        >{{ filtered().length }}
        {{ filtered().length === 1 ? 'tarefa encontrada' : 'tarefas encontradas' }}</span
      >
    </div>
    <div class="task-table-wrap" role="region" aria-label="Lista de tarefas" tabindex="0">
      <table class="task-table">
        <thead>
          <tr>
            <th>Tarefa</th>
            <th>Projeto</th>
            <th>Situação</th>
            <th>Prioridade</th>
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
                <span class="project-table-name"
                  ><i [style.background]="projectColor(task.projectId)"></i
                  >{{ projectName(task.projectId) }}</span
                >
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
                <span class="priority" [attr.data-priority]="task.priority"
                  ><td-icon name="flag" [size]="12" />{{
                    task.priority === 'alta'
                      ? 'Alta'
                      : task.priority === 'media'
                        ? 'Média'
                        : 'Baixa'
                  }}</span
                >
              </td>
              <td>
                <span class="table-person"
                  ><span class="avatar tiny" [style.background]="member(task.assignee).color">{{
                    member(task.assignee).initials
                  }}</span
                  >{{ member(task.assignee).name }}</span
                >
              </td>
              <td>
                <span class="task-date" [class.overdue]="late(task)">{{ dateText(task.due) }}</span>
              </td>
            </tr>
          } @empty {
            <tr>
              <td colspan="6" class="table-empty">
                <td-icon name="search" [size]="25" />
                <h2>Nenhuma tarefa nesta seleção.</h2>
                <p>Experimente outros filtros ou comece uma nova tarefa.</p>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>`,
})
export class Tasks {
  store = inject(WorkspaceStore);
  ui = inject(Ui);
  route = inject(ActivatedRoute);
  routeQuery = toSignal(this.route.queryParamMap.pipe(map((p) => p.get('q') || '')), {
    initialValue: '',
  });
  query = signal('');
  project = signal('');
  person = signal('');
  status = signal('');
  mine = signal(false);
  members = members;
  columns = columns;
  dateText = dateText;
  late = overdue;
  filtered = computed(() =>
    filterTasks(
      this.store.tasks(),
      this.routeQuery(),
      this.mine() ? 'alex' : this.person(),
      '',
      this.project(),
    )
      .filter((t) => filterTasks([t], this.query()).length > 0)
      .filter((t) => !this.status() || t.status === this.status())
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999')),
  );
  member = (id: string) => members.find((m) => m.id === id)!;
  projectName = (id: string) => this.store.projects().find((p) => p.id === id)?.name || 'Projeto';
  projectColor = (id: string) => this.store.projects().find((p) => p.id === id)?.color || '#7773d4';
}
