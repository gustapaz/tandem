import { Injectable, signal, computed, effect } from '@angular/core';
import { seedWorkspace } from './seed';
import { sanitize, columns, progress, isoDay, overdue } from './model';
import type { Workspace, Task, Status, Project, Comment } from './model';
@Injectable({ providedIn: 'root' })
export class WorkspaceStore {
  readonly warning = signal('');
  readonly notice = signal('');
  private timer: ReturnType<typeof setTimeout> | undefined;
  readonly state = signal<Workspace>(this.load());
  readonly projects = computed(() => this.state().projects);
  readonly tasks = computed(() => this.state().tasks);
  readonly activity = computed(() => this.state().activity);
  readonly complete = computed(() => this.tasks().filter((t) => t.status === 'done').length);
  readonly late = computed(() => this.tasks().filter((t) => overdue(t)).length);
  readonly dueToday = computed(
    () => this.tasks().filter((t) => t.due === isoDay() && t.status !== 'done').length,
  );
  readonly percent = computed(() => progress(this.tasks()));
  constructor() {
    effect(() => {
      try {
        localStorage.setItem('tandem-workspace', JSON.stringify(this.state()));
        if (this.warning().startsWith('Não foi possível salvar')) this.warning.set('');
      } catch {
        this.warning.set(
          'Não foi possível salvar neste navegador. Suas alterações funcionam apenas nesta sessão.',
        );
      }
    });
  }
  private load() {
    try {
      const raw = localStorage.getItem('tandem-workspace');
      if (raw) {
        const data = sanitize(JSON.parse(raw));
        if (data) return data;
        this.warning.set(
          'Os dados locais não puderam ser recuperados. Um novo exemplo foi carregado.',
        );
      }
    } catch {
      this.warning.set(
        'O armazenamento local está indisponível. O exemplo foi carregado nesta sessão.',
      );
    }
    return seedWorkspace();
  }
  toast(text: string) {
    this.notice.set(text);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.notice.set(''), 3500);
  }
  private log(text: string, projectId: string, taskId = '', kind = 'update') {
    return {
      id: crypto.randomUUID(),
      text,
      projectId,
      taskId,
      kind,
      created: new Date().toISOString(),
    };
  }
  saveTask(task: Task, isNew = false) {
    this.state.update((w) => ({
      ...w,
      tasks: isNew ? [task, ...w.tasks] : w.tasks.map((t) => (t.id === task.id ? task : t)),
      activity: [
        this.log(
          `Alex ${isNew ? 'criou' : 'atualizou'} “${task.title}”.`,
          task.projectId,
          task.id,
          isNew ? 'create' : 'update',
        ),
        ...w.activity,
      ].slice(0, 150),
    }));
    this.toast(
      isNew ? 'Tarefa criada no seu workspace local.' : 'Tarefa atualizada neste dispositivo.',
    );
  }
  moveTask(id: string, status: Status, visibleIds?: string[], index = 0) {
    const task = this.tasks().find((t) => t.id === id);
    if (!task) return;
    const target = this.tasks()
      .filter((t) => t.projectId === task.projectId && t.status === status && t.id !== id)
      .sort((a, b) => a.order - b.order);
    const before = visibleIds?.[index];
    const insert = before ? target.findIndex((t) => t.id === before) : target.length;
    target.splice(insert < 0 ? target.length : insert, 0, { ...task, status });
    const updated = new Map(target.map((t, i) => [t.id, { ...t, order: i }]));
    this.state.update((w) => ({
      ...w,
      tasks: w.tasks.map((t) => updated.get(t.id) || t),
      activity:
        task.status === status
          ? w.activity
          : [
              this.log(
                `Alex moveu “${task.title}” para ${columns.find((c) => c.id === status)!.name.toLowerCase()}.`,
                task.projectId,
                id,
                'status',
              ),
              ...w.activity,
            ].slice(0, 150),
    }));
    this.toast(`Tarefa em ${columns.find((c) => c.id === status)!.name.toLowerCase()}.`);
  }
  deleteTask(id: string) {
    const task = this.tasks().find((t) => t.id === id);
    if (!task) return;
    this.state.update((w) => ({
      ...w,
      tasks: w.tasks.filter((t) => t.id !== id),
      activity: [
        this.log(`Alex excluiu “${task.title}”.`, task.projectId, '', 'delete'),
        ...w.activity,
      ].slice(0, 150),
    }));
    this.toast('Tarefa excluída deste workspace local.');
  }
  saveProject(project: Project) {
    const exists = this.projects().some((p) => p.id === project.id);
    this.state.update((w) => ({
      ...w,
      projects: exists
        ? w.projects.map((p) => (p.id === project.id ? project : p))
        : [...w.projects, project],
      activity: [
        this.log(
          `Alex ${exists ? 'atualizou' : 'criou'} o projeto ${project.name}.`,
          project.id,
          '',
          'project',
        ),
        ...w.activity,
      ].slice(0, 150),
    }));
    this.toast(exists ? 'Projeto atualizado.' : 'Projeto criado. Seu quadro já está pronto.');
  }
  deleteProject(id: string) {
    const project = this.projects().find((p) => p.id === id);
    if (!project) return;
    this.state.update((w) => ({
      ...w,
      projects: w.projects.filter((p) => p.id !== id),
      tasks: w.tasks.filter((t) => t.projectId !== id),
      activity: [
        this.log(`Alex excluiu o projeto ${project.name} e suas tarefas.`, '', '', 'delete'),
        ...w.activity,
      ].slice(0, 150),
    }));
    this.toast('Projeto e tarefas removidos deste dispositivo.');
  }
  reset() {
    this.state.set(seedWorkspace());
    this.toast('Workspace demonstrativo restaurado.');
  }
  addComment(id: string, text: string): Comment | undefined {
    const task = this.tasks().find((t) => t.id === id);
    if (!task || !text.trim()) return;
    const comment: Comment = {
      id: crypto.randomUUID(),
      text: text.trim().slice(0, 1000),
      author: 'alex',
      created: new Date().toISOString(),
    };
    this.state.update((w) => ({
      ...w,
      tasks: w.tasks.map((t) => (t.id === id ? { ...t, comments: [...t.comments, comment] } : t)),
      activity: [
        this.log(`Alex comentou em “${task.title}”.`, task.projectId, id, 'comment'),
        ...w.activity,
      ].slice(0, 150),
    }));
    this.toast('Comentário salvo apenas neste dispositivo.');
    return comment;
  }
  export() {
    const blob = new Blob([JSON.stringify(this.state(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tandem-workspace.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toast('Exportação local preparada para download.');
  }
}
