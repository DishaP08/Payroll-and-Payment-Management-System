import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { OrgAdminVendorService } from '../../../core/services/org-admin-vendor.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { OrgVendorPayment } from '../../../core/models/payment.models';

@Component({
  selector: 'app-vendor-payments',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './vendor-payments.component.html',
  styleUrls: ['./vendor-payments.component.css']
})
export class VendorPaymentsComponent implements OnInit {
  displayedColumns: string[] = [ 'vendorId', 'purpose', 'amount', 'actions'];
  dataSource: OrgVendorPayment[] = [];
  isLoading = true;

  constructor(
    private vendorService: OrgAdminVendorService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void { this.loadPendingPayments(); }

  loadPendingPayments(): void {
    this.isLoading = true;
    this.vendorService.getPendingVendorPayments().subscribe({
      next: (data) => {
        console.log("Fetched pending payments for org:", data); // DEBUG
        this.dataSource = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error fetching pending payments:", err); // DEBUG
        this.notificationService.showError('Failed to load pending payments.');
        this.isLoading = false;
      }
    });
  }

  handleAction(paymentId: number, action: 'approve' | 'reject'): void {
    if (action === 'reject') {
      const reason = prompt('Please provide a reason for rejection:');
      if (!reason) {
        this.notificationService.showError('Rejection requires a reason.');
        return;
      }
      this.confirmAndPerformAction(paymentId, 'reject', reason);
    } else {
      this.confirmAndPerformAction(paymentId, 'approve');
    }
  }

  private confirmAndPerformAction(paymentId: number, action: 'approve' | 'reject', reason?: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: `Confirm ${action}`, message: `Are you sure you want to ${action} this payment?` }
    }).afterClosed().subscribe(result => {
      if (result) {
        const action$ = action === 'approve'
          ? this.vendorService.approveVendorPayment(paymentId)
          : this.vendorService.rejectVendorPayment(paymentId, reason!);
        
        action$.subscribe({
          next: () => {
            this.notificationService.showSuccess(`Payment ${action}d successfully. It has been forwarded to the bank for final approval.`);
            this.loadPendingPayments(); // Refresh the list
          },
          error: (err) => this.notificationService.showError(err.error?.message || `Failed to ${action} payment.`)
        });
      }
    });
  }
}