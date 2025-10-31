import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <div class="container">
      <h1 class="page-title">Employee Dashboard</h1>
      <mat-card>
        <mat-card-content>
          <p>Welcome!</p>
          <p>Use the sidebar to view your salary slips and manage any grievances.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class DashboardComponent {}