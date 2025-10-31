import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { AdminService } from '../../../core/services/admin.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PendingOrganizationResponse } from '../../../core/models/organization.models';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-pending-orgs',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './pending-orgs.component.html',
  styleUrls: ['./pending-orgs.component.css']
})
export class PendingOrgsComponent implements OnInit {
  displayedColumns: string[] = ['name', 'email', 'kycUrl', 'actions'];
  dataSource: PendingOrganizationResponse[] = [];
  isLoading = true;

  constructor(
    private adminService: AdminService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadPendingOrgs();
  }

  loadPendingOrgs(): void {
    this.isLoading = true;
    this.adminService.getPendingOrganizations().subscribe({
      next: (data) => {
        this.dataSource = data;
        this.isLoading = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load pending organizations.');
        this.isLoading = false;
      }
    });
  }

  handleAction(orgId: number, action: 'approve' | 'reject'): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `${action.charAt(0).toUpperCase() + action.slice(1)} Organization`,
        message: `Are you sure you want to ${action} this organization?`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.performAction(orgId, action);
      }
    });
  }

  private performAction(orgId: number, action: 'approve' | 'reject'): void {
    const action$ = action === 'approve'
      ? this.adminService.approveOrganization(orgId)
      : this.adminService.rejectOrganization(orgId);

    action$.subscribe({
      next: () => {
        this.notificationService.showSuccess(`Organization ${action}d successfully.`);
        this.loadPendingOrgs(); // Refresh the list
      },
      error: () => this.notificationService.showError(`Failed to ${action} organization.`)
    });
  }
}