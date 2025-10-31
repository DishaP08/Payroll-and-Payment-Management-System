import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <div class="container">
      <h1 class="page-title">Client Dashboard</h1>
      <mat-card>
        <mat-card-content>
          <p>Welcome, Client.</p>
          <p>Use the sidebar to submit new project requests and manage payment approvals for your organization.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class DashboardComponent {}