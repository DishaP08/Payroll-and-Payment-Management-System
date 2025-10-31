import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProjectsComponent } from './projects/projects.component';
import { PaymentsComponent } from './payments/payments.component';

export const CLIENT_ROUTES: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'projects', component: ProjectsComponent },
  { path: 'payments', component: PaymentsComponent },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];