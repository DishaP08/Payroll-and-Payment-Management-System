import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { AdminService } from '../../../core/services/admin.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PendingEmployeeResponse } from '../../../core/models/employee.models';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { OrganizationList } from '../../../core/models/organization.models'; // Import the new model

@Component({
  selector: 'app-pending-employees',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatFormFieldModule, MatSelectModule],
  templateUrl: './pending-employees.component.html',
  styleUrls: ['./pending-employees.component.css']
})
export class PendingEmployeesComponent implements OnInit {
  displayedColumns: string[] = [ 'name', 'email', 'kycUrl', 'actions'];
  dataSource: PendingEmployeeResponse[] = [];
  
  // THE FIX: Declare the property with the correct type from the start.
  organizations: OrganizationList[] = []; 
  
  selectedOrgId?: number;
  isLoading = false;
  isOrgsLoading = true;

  constructor(
    private adminService: AdminService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    console.log("Loading active organizations for dropdown...");
    this.adminService.getActiveOrganizations().subscribe({
      next: (orgs: OrganizationList[]) => { // Ensure the incoming data is treated as the correct type
        console.log("✅ SUCCESS: Fetched active organizations:", orgs);
        this.organizations = orgs;
        this.isOrgsLoading = false;
      },
      error: (err) => {
        console.error("❌ ERROR: Could not load organizations:", err);
        this.notificationService.showError('Could not load organizations list.');
        this.isOrgsLoading = false;
      }
    });
  }

  onOrgSelectionChange(orgId: number): void {
    this.selectedOrgId = orgId;
    this.isLoading = true;
    this.dataSource = [];
    console.log(`Fetching pending employees for Org ID: ${orgId}...`);

    this.adminService.getPendingEmployees(orgId).subscribe({
      next: (data) => {
        console.log(`✅ SUCCESS: Fetched pending employees for Org ID ${orgId}:`, data);
        if (data.length === 0) {
            console.log("API returned an empty list. No pending employees for this org.");
        }
        this.dataSource = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(`❌ ERROR: Failed to load pending employees for Org ID ${orgId}:`, err);
        this.notificationService.showError('Failed to load pending employees for this organization.');
        this.isLoading = false;
      }
    });
  }

  // handleAction(empId: number, action: 'approve' | 'reject'): void {
  //   const dialogRef = this.dialog.open(ConfirmDialogComponent, {
  //     data: { title: `${action} Employee`, message: `Are you sure you want to ${action} this employee?` }
  //   });

  //   dialogRef.afterClosed().subscribe(result => {
  //     if (result) {
  //       const action$ = action === 'approve' ? this.adminService.approveEmployee(empId) : this.adminService.rejectEmployee(empId);
  //       action$.subscribe({
  //         next: () => {
  //           this.notificationService.showSuccess(`Employee ${action}d successfully.`);
  //           if (this.selectedOrgId) {
  //             this.onOrgSelectionChange(this.selectedOrgId); // Refresh list
  //           }
  //         },
  //         error: () => this.notificationService.showError(`Failed to ${action} employee.`)
  //       });
  //     }
  //   });
  // }

  handleAction(empId: number, action: 'approve' | 'reject'): void {
    if (action === 'reject') {
      const reason = prompt('Please provide a reason for rejecting this employee:');
      if (!reason || reason.trim() === '') {
        this.notificationService.showError('A reason is required for rejection.');
        return;
      }
      this.confirmAndPerformAction(empId, 'reject', reason.trim());
    } else {
      this.confirmAndPerformAction(empId, 'approve');
    }
  }

  private confirmAndPerformAction(empId: number, action: 'approve' | 'reject', reason?: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: `${action} Employee`, message: `Are you sure you want to ${action} this employee?` }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // --- THE FIX ---
        const action$ = action === 'approve'
          ? this.adminService.approveEmployee(empId)
          : this.adminService.rejectEmployee(empId, reason!); // Pass the reason

        action$.subscribe({
          next: () => {
            this.notificationService.showSuccess(`Employee ${action}d successfully.`);
            if (this.selectedOrgId) {
              this.onOrgSelectionChange(this.selectedOrgId); // Refresh list
            }
          },
          error: () => this.notificationService.showError(`Failed to ${action} employee.`)
        });
      }
    });
  }
}