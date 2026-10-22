import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitize, filterTasks, progress, overdue, type Workspace } from '../src/app/model.ts';
const fixture = (): Workspace => ({
  version: 1,
  projects: [
    {
      id: 'p',
      name: 'Projeto',
      description: '',
      color: '#6962d9',
      symbol: 'P',
      due: '',
      created: '2026-10-21',
    },
  ],
  tasks: [
    {
      id: 't',
      projectId: 'p',
      title: 'Revisão da página',
      description: 'Interface responsiva',
      status: 'doing',
      priority: 'alta',
      assignee: 'alex',
      due: '2026-10-20',
      label: 'Design',
      checklist: [],
      comments: [],
      order: 0,
      created: '2026-10-21',
    },
  ],
  activity: [],
});
test('restaura dados válidos sem perder os campos', () => {
  const data = fixture();
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(data))), data);
});
test('rejeita dados corrompidos e referências órfãs', () => {
  assert.equal(sanitize(null), null);
  const data = fixture();
  data.tasks[0].projectId = 'ausente';
  assert.equal(sanitize(data), null);
});
test('rejeita IDs repetidos e enums inválidos', () => {
  const data = fixture();
  data.tasks.push({ ...data.tasks[0] });
  assert.equal(sanitize(data), null);
  const other = fixture();
  other.tasks[0].status = 'invalid' as never;
  assert.equal(sanitize(other), null);
});
test('busca ignora acentos e combina filtros', () => {
  const tasks = fixture().tasks;
  assert.equal(filterTasks(tasks, 'revisao', 'alex', 'alta', 'p').length, 1);
  assert.equal(filterTasks(tasks, 'revisao', 'julia').length, 0);
  assert.equal(filterTasks(tasks, 'inexistente').length, 0);
});
test('progresso acompanha tarefas concluídas e lista vazia', () => {
  const tasks = fixture().tasks;
  assert.equal(progress([]), 0);
  assert.equal(progress(tasks), 0);
  tasks[0].status = 'done';
  assert.equal(progress(tasks), 100);
});
test('atraso exclui tarefas concluídas e sem prazo', () => {
  const t = fixture().tasks[0];
  assert.equal(overdue(t, '2026-10-21'), true);
  t.status = 'done';
  assert.equal(overdue(t, '2026-10-21'), false);
  t.status = 'doing';
  t.due = '';
  assert.equal(overdue(t, '2026-10-21'), false);
});
