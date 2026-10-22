import { Component, input, inject, computed } from '@angular/core';
import { CdkDragHandle } from '@angular/cdk/drag-drop';
import { Icon } from './icon';
import { Ui } from './ui';
import { members, dateText, overdue } from './model';
import type { Task } from './model';
@Component({
  selector: 'td-task-card',
  standalone: true,
  imports: [Icon, CdkDragHandle],
  template: `<article class="task-card">
    <div class="task-card-top">
      <span class="label" [attr.data-label]="task().label">{{ task().label }}</span
      ><button
        class="drag-handle"
        cdkDragHandle
        tabindex="-1"
        [attr.aria-label]="'Arrastar ' + task().title"
      >
        <td-icon name="grip" [size]="16" />
      </button>
    </div>
    <button class="task-title" (click)="ui.editTask(task().id)">{{ task().title }}</button>
    @if (task().description) {
      <p>{{ task().description }}</p>
    }
    <div class="task-card-meta">
      <span class="priority" [attr.data-priority]="task().priority"
        ><td-icon name="flag" [size]="12" />{{ priorityText() }}</span
      ><span class="task-id">{{ task().id }}</span>
    </div>
    @if (task().checklist.length) {
      <div class="check-progress"><span [style.width.%]="checkPercent()"></span></div>
    }
    <div class="task-card-bottom">
      <span class="task-date" [class.overdue]="late()"
        ><td-icon name="calendar" [size]="13" />{{ dateText(task().due) }}</span
      >
      <div class="card-counts">
        @if (task().checklist.length) {
          <span
            ><td-icon name="task" [size]="13" />{{ doneChecks() }}/{{
              task().checklist.length
            }}</span
          >
        }
        @if (task().comments.length) {
          <span><td-icon name="message" [size]="13" />{{ task().comments.length }}</span>
        }
      </div>
      <span
        class="avatar tiny"
        [style.background]="member().color"
        [attr.aria-label]="member().name"
        [title]="member().name"
        >{{ member().initials }}</span
      >
    </div>
  </article>`,
})
export class TaskCard {
  task = input.required<Task>();
  ui = inject(Ui);
  dateText = dateText;
  member = computed(() => members.find((m) => m.id === this.task().assignee)!);
  doneChecks = computed(() => this.task().checklist.filter((c) => c.done).length);
  checkPercent = computed(() =>
    this.task().checklist.length ? (this.doneChecks() / this.task().checklist.length) * 100 : 0,
  );
  late = computed(() => overdue(this.task()));
  priorityText = computed(() =>
    this.task().priority === 'alta' ? 'Alta' : this.task().priority === 'media' ? 'Média' : 'Baixa',
  );
}
