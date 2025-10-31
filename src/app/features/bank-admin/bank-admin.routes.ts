import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { PendingOrgsComponent } from './pending-orgs/pending-orgs.component';
import { PendingEmployeesComponent } from './pending-employees/pending-employees.component';
import { PendingPaymentsComponent } from './pending-payments/pending-payments.component';
import { PayrollApprovalComponent } from './payroll-approval/payroll-approval.component';
export const BANK_ADMIN_ROUTES: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'pending-organizations', component: PendingOrgsComponent },
  { path: 'pending-employees', component: PendingEmployeesComponent },
    { path: 'payroll-approval', component: PayrollApprovalComponent },  // We can add this later
  { path: 'pending-payments', component: PendingPaymentsComponent }, // We can add this later
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];