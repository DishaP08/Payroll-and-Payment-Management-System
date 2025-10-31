import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <div class="container">
      <h1 class="page-title">Vendor Dashboard</h1>
      <mat-card>
        <mat-card-content>
          <p>Welcome, Vendor.</p>
          <p>Use the sidebar to view your project requests and submit payment requests for your services.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class DashboardComponent {}