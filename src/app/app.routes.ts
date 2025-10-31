import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { FullLayoutComponent } from './shared/layout/full-layout/full-layout.component';

export const routes: Routes = [
  { path: 'auth', loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES) },
  {
    path: 'bank-admin',
    component: FullLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['BANK_ADMIN'] },
    loadChildren: () => import('./features/bank-admin/bank-admin.routes').then(m => m.BANK_ADMIN_ROUTES)
  },
  {
    path: 'org-admin',
    component: FullLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['ORG_ADMIN'] },
    loadChildren: () => import('./features/org-admin/org-admin.routes').then(m => m.ORG_ADMIN_ROUTES)
  },
  {
    path: 'employee',
    component: FullLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['EMPLOYEE'] },
    loadChildren: () => import('./features/employee/employee.routes').then(m => m.EMPLOYEE_ROUTES)
  },
  {
    path: 'client',
    component: FullLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['CLIENT'] },
    loadChildren: () => import('./features/client/client.routes').then(m => m.CLIENT_ROUTES)
  },
  {
    path: 'vendor',
    component: FullLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['VENDOR'] },
    loadChildren: () => import('./features/vendor/vendor.routes').then(m => m.VENDOR_ROUTES)
  },
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/auth/login' }
];