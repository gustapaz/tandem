import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WorkspaceStore } from './workspace';
import { Ui } from './ui';
import { Icon } from './icon';
import { members, columns, progress, dateText, overdue } from './model';
@Component({
  standalone: true,
  imports: [RouterLink, Icon],
  template: `<div class="page-heading">
      <div>
        <p class="eyebrow"><td-icon name="sun" [size]="15" />UM BOM DIA PARA FAZER ACONTECER</p>
        <h1>Olá, Alex<span class="wave">✳</span></h1>
        <p>Um pouco de clareza para seguir no mesmo ritmo.</p>
      </div>
      <button class="button primary" (click)="ui.newTask()">
        <td-icon name="plus" [size]="17" />Nova tarefa
      </button>
    </div>
    <section class="welcome-panel">
      <div>
        <span class="pill"><span></span>ESTÚDIO CRIATIVO</span>
        <h2>Grandes ideias.<br /><span>Pequenos próximos passos.</span></h2>
        <p>
          Você tem
          <strong
            >{{ store.dueToday() }}
            {{ store.dueToday() === 1 ? 'tarefa para hoje' : 'tarefas para hoje' }}</strong
          >. Encontre seu foco e deixe o resto com o seu quadro.
        </p>
        <a routerLink="/tarefas" class="button dark"
          >Ver minhas prioridades <td-icon name="arrow" [size]="17"
        /></a>
      </div>
      <div class="welcome-art" aria-hidden="true">
        <div class="orbit one"></div>
        <div class="orbit two"></div>
        <span class="floating-note note-back"><i></i><b></b><em></em></span
        ><span class="floating-note note-front"><span>✓</span><i></i><b></b></span
        ><span class="art-star">✳</span><span class="art-dot"></span>
      </div>
    </section>
    <section class="stats-grid" aria-label="Resumo do workspace">
      <article>
        <span class="stat-icon lavender"><td-icon name="folder" /></span>
        <div>
          <strong>{{ store.projects().length }}</strong>
          <p>projetos em movimento</p>
        </div>
      </article>
      <article>
        <span class="stat-icon blue"><td-icon name="task" /></span>
        <div>
          <strong>{{ store.tasks().length - store.complete() }}</strong>
          <p>tarefas em aberto</p>
        </div>
      </article>
      <article>
        <span class="stat-icon green"><td-icon name="check" /></span>
        <div>
          <strong>{{ store.complete() }}</strong>
          <p>tarefas concluídas</p>
        </div>
      </article>
      <article>
        <span class="stat-icon peach"><td-icon name="clock" /></span>
        <div>
          <strong>{{ store.late() }}</strong>
          <p>prazos para revisar</p>
        </div>
        <a routerLink="/tarefas" aria-label="Revisar tarefas"
          ><td-icon name="arrow" [size]="18"
        /></a>
      </article>
    </section>
    <div class="dashboard-columns">
      <section class="panel priority-panel">
        <div class="panel-heading">
          <div>
            <h2>Seu foco, agora</h2>
            <p>Próximos passos atribuídos a você.</p>
          </div>
          <a routerLink="/tarefas" class="text-link"
            >Ver tarefas <td-icon name="arrow" [size]="15"
          /></a>
        </div>
        @for (task of focusTasks(); track task.id) {
          <div class="focus-task">
            <button
              class="complete-check"
              [attr.aria-label]="'Concluir ' + task.title"
              (click)="store.moveTask(task.id, 'done')"
            >
              <td-icon name="check" [size]="13" /></button
            ><button class="focus-task-title" (click)="ui.editTask(task.id)">
              <strong>{{ task.title }}</strong
              ><span>{{ projectName(task.projectId) }}</span></button
            ><span class="task-date" [class.overdue]="isLate(task)">{{ dateText(task.due) }}</span
            ><span
              class="priority-dot"
              [attr.data-priority]="task.priority"
              [title]="'Prioridade ' + task.priority"
            ></span>
          </div>
        } @empty {
          <div class="small-empty">
            <td-icon name="check" [size]="28" />
            <p>Tudo em dia por aqui. Que tal explorar um novo projeto?</p>
          </div>
        }
      </section>
      <section class="panel progress-panel">
        <div class="panel-heading">
          <div>
            <h2>Um passo de cada vez</h2>
            <p>O progresso do seu workspace.</p>
          </div>
          <td-icon name="spark" [size]="19" />
        </div>
        <div class="progress-summary">
          <div class="donut" [style.--progress]="store.percent() * 3.6 + 'deg'">
            <div>
              <strong>{{ store.percent() }}<small>%</small></strong
              ><span>concluído</span>
            </div>
          </div>
          <div class="status-legend">
            @for (col of columns; track col.id) {
              <div>
                <span><i [style.background]="col.color"></i>{{ col.name }}</span
                ><strong>{{ statusCount(col.id) }}</strong>
              </div>
            }
          </div>
        </div>
      </section>
    </div>
    <section class="projects-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">IDEIAS GANHANDO FORMA</p>
          <h2>Seus projetos</h2>
        </div>
        <a routerLink="/projetos" class="text-link"
          >Ver todos <td-icon name="arrow" [size]="16"
        /></a>
      </div>
      <div class="project-grid">
        @for (project of store.projects().slice(0, 3); track project.id) {
          <a [routerLink]="['/projetos', project.id]" class="project-card"
            ><span class="project-symbol" [style.--project-color]="project.color">{{
              project.symbol
            }}</span
            ><span class="project-arrow"><td-icon name="arrow" [size]="17" /></span>
            <h3>{{ project.name }}</h3>
            <p>{{ project.description }}</p>
            <div class="project-progress-label">
              <span
                >{{ projectDone(project.id) }} de
                {{ projectTasks(project.id).length }} tarefas</span
              ><strong>{{ projectProgress(project.id) }}%</strong>
            </div>
            <div class="progress-bar">
              <span
                [style.width.%]="projectProgress(project.id)"
                [style.background]="project.color"
              ></span>
            </div>
            <div class="project-card-footer">
              <div class="avatar-stack">
                @for (member of members.slice(0, 3); track member.id) {
                  <span
                    class="avatar tiny"
                    [style.background]="member.color"
                    [title]="member.name"
                    >{{ member.initials }}</span
                  >
                }
              </div>
              <span><td-icon name="calendar" [size]="13" />{{ dateText(project.due) }}</span>
            </div></a
          >
        } @empty {
          <button class="new-project-card" (click)="ui.newProject()">
            <td-icon name="plus" [size]="27" />Comece seu primeiro projeto
          </button>
        }
      </div>
    </section>
    <section class="team-note">
      <span class="note-star">✳</span>
      <div>
        <h3>Juntos, o caminho fica mais leve.</h3>
        <p>Este workspace é uma demonstração. Pessoas e atividades são fictícias.</p>
      </div>
      <button class="text-link" (click)="ui.about()">
        Conheça a experiência <td-icon name="arrow" [size]="16" />
      </button>
    </section>`,
})
export class Dashboard {
  store = inject(WorkspaceStore);
  ui = inject(Ui);
  members = members;
  columns = columns;
  dateText = dateText;
  isLate = overdue;
  focusTasks = computed(() =>
    this.store
      .tasks()
      .filter((t) => t.assignee === 'alex' && t.status !== 'done')
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))
      .slice(0, 4),
  );
  projectName = (id: string) => this.store.projects().find((p) => p.id === id)?.name || 'Projeto';
  statusCount = (status: string) => this.store.tasks().filter((t) => t.status === status).length;
  projectTasks = (id: string) => this.store.tasks().filter((t) => t.projectId === id);
  projectDone = (id: string) => this.projectTasks(id).filter((t) => t.status === 'done').length;
  projectProgress = (id: string) => progress(this.projectTasks(id));
}
