import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./dashboard').then((m) => m.Dashboard),
    title: 'Visão geral — Tandem',
  },
  {
    path: 'projetos',
    loadComponent: () => import('./projects').then((m) => m.Projects),
    title: 'Projetos — Tandem',
  },
  {
    path: 'projetos/:id',
    loadComponent: () => import('./board').then((m) => m.Board),
    title: 'Quadro do projeto — Tandem',
  },
  {
    path: 'tarefas',
    loadComponent: () => import('./tasks').then((m) => m.Tasks),
    title: 'Tarefas — Tandem',
  },
  {
    path: 'atividade',
    loadComponent: () => import('./activity').then((m) => m.ActivityPage),
    title: 'Atividade — Tandem',
  },
  { path: '**', redirectTo: '' },
];
