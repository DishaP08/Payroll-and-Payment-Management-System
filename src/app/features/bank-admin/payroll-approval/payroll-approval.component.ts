import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { AdminService } from '../../../core/services/admin.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PayrollBatchResponse } from '../../../core/models/payroll.models';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-payroll-approval',
  standalone: true,
  imports: [
    CommonModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatListModule,
    MatChipsModule
  ],
  templateUrl: './payroll-approval.component.html',
  styleUrls: ['./payroll-approval.component.css']
})
export class PayrollApprovalComponent implements OnInit {
  dataSource: PayrollBatchResponse[] = [];
  isLoading = true;
  months: string[] = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  constructor(
    private adminService: AdminService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadPendingBatches();
  }

  loadPendingBatches(): void {
  this.isLoading = true;
  console.log("Bank Admin is attempting to fetch pending payroll batches...");

  this.adminService.getPendingPayrollBatches().subscribe({
    next: (data) => {
      console.log("✅ SUCCESS: Fetched pending payroll batches:", data);
      if (data.length === 0) {
        console.log("API returned an empty list. No batches are awaiting bank approval.");
      }
      this.dataSource = data;
      this.isLoading = false;
    },
    error: (err) => {
      console.error("❌ ERROR: Failed to load pending payroll batches. Full error object:", err);
      this.notificationService.showError('Failed to load payroll batches. Check console for details.');
      this.isLoading = false;
    }
  });
}

  // handleAction(batchId: number, action: 'approve' | 'reject'): void {
  //   this.dialog.open(ConfirmDialogComponent, {
  //     data: {
  //       title: `Confirm Payroll ${action.charAt(0).toUpperCase() + action.slice(1)}`,
  //       message: `Are you sure you want to ${action} this entire payroll batch? This action cannot be undone.`
  //     }
  //   }).afterClosed().subscribe(result => {
  //     if (result) {
  //       const action$ = action === 'approve'
  //         ? this.adminService.approvePayrollBatch(batchId)
  //         : this.adminService.rejectPayrollBatch(batchId);

  //       action$.subscribe({
  //         next: () => {
  //           this.notificationService.showSuccess(`Payroll batch has been ${action}d.`);
  //           this.loadPendingBatches();
  //         },
  //         error: (err) => this.notificationService.showError(err.error?.message || `Failed to ${action} the batch.`)
  //       });
  //     }
  //   });
  // }
  // ...
  handleAction(batchId: number, action: 'approve' | 'reject'): void {
    if (action === 'reject') {
      const reason = prompt('Please provide a reason for rejecting this payroll batch:');
      if (!reason || reason.trim() === '') {
        this.notificationService.showError('A reason is required for rejection.');
        return;
      }
      this.confirmAndPerformAction(batchId, 'reject', reason.trim());
    } else {
      this.confirmAndPerformAction(batchId, 'approve');
    }
  }

  private confirmAndPerformAction(batchId: number, action: 'approve' | 'reject', reason?: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `Confirm Payroll ${action}`,
        message: `Are you sure you want to ${action} this entire payroll batch? This action cannot be undone.`
      }
    }).afterClosed().subscribe(result => {
      if (result) {
        // --- THE FIX ---
        const action$ = action === 'approve'
          ? this.adminService.approvePayrollBatch(batchId)
          : this.adminService.rejectPayrollBatch(batchId, reason!); // Pass the reason here

        action$.subscribe({
          next: () => {
            this.notificationService.showSuccess(`Payroll batch has been ${action}d.`);
            this.loadPendingBatches();
          },
          error: (err) => this.notificationService.showError(err.error?.message || `Failed to ${action} the batch.`)
        });
      }
    });
  }
// ...
}
