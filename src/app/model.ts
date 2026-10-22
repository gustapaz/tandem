export type Status = 'backlog' | 'doing' | 'review' | 'done';
export type Priority = 'alta' | 'media' | 'baixa';
export interface Member {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: string;
}
export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  symbol: string;
  due: string;
  created: string;
}
export interface CheckItem {
  id: string;
  text: string;
  done: boolean;
}
export interface Comment {
  id: string;
  text: string;
  created: string;
  author: string;
}
export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  assignee: string;
  due: string;
  label: string;
  checklist: CheckItem[];
  comments: Comment[];
  order: number;
  created: string;
}
export interface Activity {
  id: string;
  text: string;
  projectId: string;
  taskId: string;
  created: string;
  kind: string;
}
export interface Workspace {
  version: 1;
  projects: Project[];
  tasks: Task[];
  activity: Activity[];
}
export const columns: { id: Status; name: string; color: string }[] = [
  { id: 'backlog', name: 'A fazer', color: '#939aa7' },
  { id: 'doing', name: 'Em andamento', color: '#6d74e8' },
  { id: 'review', name: 'Em revisão', color: '#d39741' },
  { id: 'done', name: 'Concluído', color: '#3c9a7b' },
];
export const members: Member[] = [
  { id: 'alex', name: 'Alex Costa', initials: 'AC', color: '#dedcf8', role: 'Product designer' },
  { id: 'julia', name: 'Júlia Mendes', initials: 'JM', color: '#f5e1d1', role: 'Desenvolvimento' },
  { id: 'rafa', name: 'Rafa Lima', initials: 'RL', color: '#dcebdd', role: 'Design de interface' },
  { id: 'leo', name: 'Léo Santos', initials: 'LS', color: '#d9e5f1', role: 'Conteúdo' },
];
export const labels = ['Design', 'Desenvolvimento', 'Conteúdo', 'Pesquisa', 'Planejamento'];
export function isoDay(offset = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function overdue(task: Task, today = isoDay()) {
  return Boolean(task.due && task.due < today && task.status !== 'done');
}
export function progress(tasks: Task[]) {
  return tasks.length
    ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100)
    : 0;
}
export function dateText(date: string) {
  return date
    ? new Date(`${date}T12:00:00`)
        .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
        .replace('.', '')
    : 'Sem prazo';
}
export function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
export function filterTasks(tasks: Task[], query = '', assignee = '', priority = '', project = '') {
  const term = normalize(query.trim());
  return tasks.filter(
    (t) =>
      (!term || normalize(`${t.title} ${t.description} ${t.label}`).includes(term)) &&
      (!assignee || t.assignee === assignee) &&
      (!priority || t.priority === priority) &&
      (!project || t.projectId === project),
  );
}
export function sanitize(value: unknown): Workspace | null {
  if (!value || typeof value !== 'object') return null;
  const w = value as Workspace;
  if (
    w.version !== 1 ||
    !Array.isArray(w.projects) ||
    !Array.isArray(w.tasks) ||
    !Array.isArray(w.activity)
  )
    return null;
  const text = (v: unknown, max = 5000) => typeof v === 'string' && v.length <= max;
  const date = (v: unknown) =>
    v === '' ||
    (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)));
  const ids = new Set<string>();
  for (const p of w.projects) {
    if (
      !p ||
      !text(p.id, 80) ||
      ids.has(p.id) ||
      !text(p.name, 80) ||
      !p.name.trim() ||
      !text(p.description, 500) ||
      !/^#[a-f\d]{6}$/i.test(p.color) ||
      !text(p.symbol, 3) ||
      !date(p.due) ||
      !text(p.created, 40)
    )
      return null;
    ids.add(p.id);
  }
  const tids = new Set<string>();
  for (const t of w.tasks) {
    if (
      !t ||
      !text(t.id, 80) ||
      tids.has(t.id) ||
      !ids.has(t.projectId) ||
      !text(t.title, 150) ||
      !t.title.trim() ||
      !text(t.description) ||
      !columns.some((c) => c.id === t.status) ||
      !['alta', 'media', 'baixa'].includes(t.priority) ||
      !members.some((m) => m.id === t.assignee) ||
      !date(t.due) ||
      !labels.includes(t.label) ||
      !Number.isFinite(t.order) ||
      !text(t.created, 40) ||
      !Array.isArray(t.checklist) ||
      t.checklist.some(
        (i) => !i || !text(i.id, 80) || !text(i.text, 200) || typeof i.done !== 'boolean',
      ) ||
      !Array.isArray(t.comments) ||
      t.comments.some(
        (c) =>
          !c ||
          !text(c.id, 80) ||
          !text(c.text, 1000) ||
          !text(c.created, 40) ||
          !members.some((m) => m.id === c.author),
      )
    )
      return null;
    tids.add(t.id);
  }
  if (
    w.activity.some(
      (a) =>
        !a ||
        !text(a.id, 80) ||
        !text(a.text, 500) ||
        !text(a.created, 40) ||
        !text(a.projectId, 80) ||
        !text(a.taskId, 80) ||
        !text(a.kind, 30),
    )
  )
    return null;
  return w;
}
