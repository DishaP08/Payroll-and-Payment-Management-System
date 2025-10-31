import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { SalarySlipsComponent } from './salary-slips/salary-slips.component';
import { GrievancesComponent } from './grievances/grievances.component';

export const EMPLOYEE_ROUTES: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'salary-slips', component: SalarySlipsComponent },
  { path: 'grievances', component: GrievancesComponent },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];