import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { AdminService } from '../../../core/services/admin.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-pending-payments',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './pending-payments.component.html',
  styleUrls: ['./pending-payments.component.css']
})
export class PendingPaymentsComponent implements OnInit {
  displayedColumns: string[] = [ 'vendorId', 'organizationId', 'amount', 'purpose', 'actions'];
  dataSource: any[] = []; // Replace 'any' with a strong VendorPayment model
  isLoading = true;

  constructor(
    private adminService: AdminService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void { this.loadPendingPayments(); }

  loadPendingPayments(): void {
    this.isLoading = true;
    this.adminService.getPendingBankPayments().subscribe({
      next: (data) => { this.dataSource = data; this.isLoading = false; },
      error: () => { this.notificationService.showError('Failed to load pending payments.'); this.isLoading = false; }
    });
  }

  // 
  handleAction(paymentId: number, action: 'approve' | 'reject'): void {
  if (action === 'reject') {
    // This prompt gets the reason from the user.
    const reason = prompt('Please provide a reason for this rejection:');
    if (!reason || reason.trim() === '') {
      this.notificationService.showError('A reason is required for rejection.');
      return;
    }
    this.confirmAndPerformAction(paymentId, 'reject', reason.trim());
  } else {
    this.confirmAndPerformAction(paymentId, 'approve');
  }
}

private confirmAndPerformAction(paymentId: number, action: 'approve' | 'reject', reason?: string): void {
  this.dialog.open(ConfirmDialogComponent, {
    data: { title: `Confirm ${action}`, message: `Are you sure you want to ${action} this payment?` }
  }).afterClosed().subscribe(result => {
    if (result) {
      // This logic correctly passes the reason to the service if it's a reject action.
      const action$ = action === 'approve'
        ? this.adminService.approveBankPayment(paymentId)
        : this.adminService.rejectBankPayment(paymentId, reason!); // 'reason!' asserts that it's not null here
      
      action$.subscribe({
        next: () => {
          this.notificationService.showSuccess(`Payment ${action}d successfully.`);
          this.loadPendingPayments();
        },
        error: () => this.notificationService.showError(`Failed to ${action} payment.`)
      });
    }
  });
}
}