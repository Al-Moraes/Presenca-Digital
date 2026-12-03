
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { Admin } from './pages/admin/admin';
import { Justificativa } from './pages/justificativa/justificativa';
import { Homeadm } from './pages/home-adm/homeadm';

export const routes: Routes = [
    { path: 'justificativa', component: Justificativa },
    { path: 'admin', component: Admin },
    {
        path: '',
        loadComponent: () =>
            import('./pages/login/login').then((m) => m.Login),
    },
    {
        path: 'home',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/home/home').then((m) => m.Home),
    },
    {
        path: 'justificativa',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/justificativa/justificativa').then((m) => m.Justificativa),
    },
    {
        path: 'solicitacoes',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/solicitacoes/solicitacoes').then((m) => m.Solicitacoes),
    },
    {
        path: 'relatorio',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/relatorio/relatorio').then((m) => m.Relatorio),
    },
    {
        path: 'cadastro',
        loadComponent: () =>
            import('./pages/cadastro/cadastro').then((m) => m.Cadastro),
    },
    {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
            import('./pages/admin/admin').then((m) => m.Admin),
    },
    {
        path: 'home-adm',
        canActivate: [adminGuard],
        loadComponent: () =>
            import('./pages/home-adm/homeadm').then((m) => m.Homeadm),
    },
    {
        path: 'historico-adm',
        canActivate: [adminGuard],
        loadComponent: () =>
            import('./pages/historico-adm/historico-adm').then((m) => m.Historicoadm),
    },
    {
        path: 'perfil-adm',
        canActivate: [adminGuard],
        loadComponent: () =>
            import('./pages/perfil-adm/perfil-adm').then((m) => m.Perfiladm),
    },
    {
        path: 'perfil',
        loadComponent: () =>
            import('./pages/perfil/perfil').then((m) => m.Perfil),
    },
    {
        path: '**',
        redirectTo: '',
    },
];
