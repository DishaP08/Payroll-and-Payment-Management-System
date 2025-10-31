import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { PaymentsComponent } from './payments/payments.component';
import { ServiceRequestsComponent } from './service-requests/service-requests.component';
export const VENDOR_ROUTES: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'payments', component: PaymentsComponent },
   { path: 'service-requests', component: ServiceRequestsComponent },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];