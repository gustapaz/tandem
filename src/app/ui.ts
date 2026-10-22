import { Injectable, inject, signal } from '@angular/core';
import { WorkspaceStore } from './workspace';
import type { Task, Project, Status } from './model';
@Injectable({ providedIn: 'root' })
export class Ui {
  store = inject(WorkspaceStore);
  mode = signal('');
  task: Task = null!;
  project: Project = null!;
  isNew = false;
  trigger: HTMLElement | null = null;
  previous = '';
  confirmTitle = '';
  confirmText = '';
  confirmAction: () => void = () => {};
  checkText = '';
  commentText = '';
  readonly colors = ['#7773d4', '#dca06d', '#6a9b91', '#cf7e99', '#6c97c4', '#9a9e61'];
  private open(mode: string) {
    if (!this.mode()) this.trigger = document.activeElement as HTMLElement;
    this.mode.set(mode);
  }
  newTask(projectId?: string, status: Status = 'backlog') {
    if (!this.store.projects().length) {
      this.newProject();
      return;
    }
    this.isNew = true;
    this.checkText = '';
    this.commentText = '';
    this.task = {
      id: `TD-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
      projectId: projectId || this.store.projects()[0]!.id,
      title: '',
      description: '',
      status,
      priority: 'media',
      assignee: 'alex',
      due: '',
      label: 'Design',
      checklist: [],
      comments: [],
      order: Date.now(),
      created: new Date().toISOString(),
    };
    this.open('task');
  }
  editTask(id: string) {
    const task = this.store.tasks().find((t) => t.id === id);
    if (!task) return;
    this.task = structuredClone(task);
    this.isNew = false;
    this.checkText = '';
    this.commentText = '';
    this.open('task');
  }
  saveTask() {
    this.task.title = this.task.title.trim();
    if (this.task.title.length < 3) return;
    this.store.saveTask(structuredClone(this.task), this.isNew);
    this.close();
  }
  newProject() {
    this.isNew = true;
    this.project = {
      id: `project-${crypto.randomUUID().slice(0, 8)}`,
      name: '',
      description: '',
      color: this.colors[0]!,
      symbol: '◈',
      due: '',
      created: new Date().toISOString(),
    };
    this.open('project');
  }
  editProject(id: string) {
    const project = this.store.projects().find((p) => p.id === id);
    if (!project) return;
    this.project = structuredClone(project);
    this.isNew = false;
    this.open('project');
  }
  saveProject() {
    this.project.name = this.project.name.trim();
    if (this.project.name.length < 3) return;
    this.store.saveProject(structuredClone(this.project));
    this.close();
  }
  addCheck() {
    if (!this.checkText.trim()) return;
    this.task.checklist.push({
      id: crypto.randomUUID(),
      text: this.checkText.trim().slice(0, 200),
      done: false,
    });
    this.checkText = '';
  }
  addComment() {
    const comment = this.store.addComment(this.task.id, this.commentText);
    if (comment) {
      this.task.comments.push(comment);
      this.commentText = '';
    }
  }
  ask(title: string, text: string, action: () => void) {
    this.previous = this.mode();
    this.confirmTitle = title;
    this.confirmText = text;
    this.confirmAction = action;
    this.open('confirm');
  }
  confirm() {
    this.confirmAction();
    this.close();
  }
  cancelConfirm() {
    if (this.previous) this.mode.set(this.previous);
    else this.close();
  }
  about() {
    this.open('about');
  }
  close() {
    this.mode.set('');
  }
}
