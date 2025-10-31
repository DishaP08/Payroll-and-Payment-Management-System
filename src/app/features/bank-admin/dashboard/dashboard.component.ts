import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <div class="container">
      <h1 class="page-title">Bank Admin Dashboard</h1>
      <mat-card>
        <mat-card-content>
          <p>Welcome, Bank Administrator.</p>
          <p>Please use the sidebar to navigate to pending approvals for organizations, employees, and payments.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class DashboardComponent {}