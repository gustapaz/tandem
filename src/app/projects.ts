import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WorkspaceStore } from './workspace';
import { Ui } from './ui';
import { Icon } from './icon';
import { dateText, progress, normalize } from './model';
@Component({
  standalone: true,
  imports: [RouterLink, FormsModule, Icon],
  template: `<div class="page-heading">
      <div>
        <p class="eyebrow">UM LUGAR PARA CADA BOA IDEIA</p>
        <h1>Projetos em movimento<span class="title-dot">.</span></h1>
        <p>Organize as ideias. Dê clareza aos próximos passos.</p>
      </div>
      <button class="button primary" (click)="ui.newProject()">
        <td-icon name="plus" [size]="17" />Novo projeto
      </button>
    </div>
    <div class="collection-toolbar">
      <label class="search-inline"
        ><td-icon name="search" [size]="17" /><span class="sr-only">Buscar projetos</span
        ><input
          type="search"
          [ngModel]="query()"
          (ngModelChange)="query.set($event)"
          placeholder="Encontre um projeto" /></label
      ><span role="status"
        >{{ filtered().length }} {{ filtered().length === 1 ? 'projeto' : 'projetos' }} no
        workspace</span
      >
    </div>
    <div class="project-grid full-projects">
      @for (project of filtered(); track project.id) {
        <article class="project-card">
          <span class="project-symbol" [style.--project-color]="project.color">{{
            project.symbol
          }}</span
          ><button
            class="project-arrow icon-button"
            [attr.aria-label]="'Editar ' + project.name"
            (click)="ui.editProject(project.id)"
          >
            <td-icon name="edit" [size]="16" />
          </button>
          <h2>
            <a [routerLink]="['/projetos', project.id]">{{ project.name }}</a>
          </h2>
          <p>{{ project.description || 'Um novo espaço para suas próximas ideias.' }}</p>
          <div class="project-progress-label">
            <span>{{ taskCount(project.id) }} tarefas</span
            ><strong>{{ percent(project.id) }}%</strong>
          </div>
          <div class="progress-bar">
            <span [style.width.%]="percent(project.id)" [style.background]="project.color"></span>
          </div>
          <div class="project-card-footer">
            <span><td-icon name="calendar" [size]="14" />{{ dateText(project.due) }}</span
            ><a [routerLink]="['/projetos', project.id]" class="text-link"
              >Abrir quadro <td-icon name="arrow" [size]="15"
            /></a>
          </div>
        </article>
      }
      <button class="new-project-card" (click)="ui.newProject()">
        <span><td-icon name="plus" [size]="25" /></span><strong>Uma nova ideia?</strong>
        <p>Crie um projeto e dê o primeiro passo.</p>
      </button>
    </div>
    @if (!filtered().length && query()) {
      <div class="empty-state">
        <td-icon name="search" [size]="30" />
        <h2>Nenhum projeto com esse nome.</h2>
        <p>Tente outro termo ou crie um novo projeto.</p>
        <button class="button outline" (click)="query.set('')">Limpar busca</button>
      </div>
    }`,
})
export class Projects {
  store = inject(WorkspaceStore);
  ui = inject(Ui);
  query = signal('');
  dateText = dateText;
  filtered = computed(() =>
    this.store
      .projects()
      .filter((p) => normalize(`${p.name} ${p.description}`).includes(normalize(this.query()))),
  );
  taskCount = (id: string) => this.store.tasks().filter((t) => t.projectId === id).length;
  percent = (id: string) => progress(this.store.tasks().filter((t) => t.projectId === id));
}
