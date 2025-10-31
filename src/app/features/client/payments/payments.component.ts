import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { ClientService } from '../../../core/services/client.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ClientPaymentRequest } from '../../../core/models/payment.models';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatChipsModule],
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.css']
})
export class PaymentsComponent implements OnInit {
  displayedColumns: string[] = ['projectTitle', 'amount', 'status', 'requestDate', 'actions'];
  dataSource: ClientPaymentRequest[] = [];
  isLoading = true;

  constructor(
    private clientService: ClientService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void { this.loadPayments(); }

  loadPayments(): void {
    this.isLoading = true;
    this.clientService.getMyPayments().subscribe({
      next: (data) => { this.dataSource = data; this.isLoading = false; },
      error: () => this.notificationService.showError('Failed to load payment requests.')
    });
  }

 
  handleAction(paymentId: number, action: 'approve' | 'reject'): void {
    if (action === 'reject') {
      // --- THE FIX: Prompt for a reason ---
      const reason = prompt('Please provide a reason for rejecting this payment request:');
      if (!reason || reason.trim() === '') {
        this.notificationService.showError('A reason is required for rejection.');
        return; // Stop the process if no reason is given
      }
      // Pass the reason to the confirmation logic
      this.confirmAndPerformAction(paymentId, 'reject', reason.trim());
    } else {
      this.confirmAndPerformAction(paymentId, 'approve');
    }
  }

  // --- ADD `reason` as an optional parameter ---
  private confirmAndPerformAction(paymentId: number, action: 'approve' | 'reject', reason?: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: `${action} Payment`, message: `Are you sure you want to ${action} this request?` }
    }).afterClosed().subscribe(result => {
      if (result) {
        const action$ = action === 'approve'
          ? this.clientService.approvePayment(paymentId)
          : this.clientService.rejectPayment(paymentId, reason!); // Pass the reason to the service
        
        action$.subscribe({
          next: () => {
            this.notificationService.showSuccess(`Payment ${action}d successfully.`);
            this.loadPayments();
          },
          error: () => this.notificationService.showError(`Failed to ${action} payment.`)
        });
      }
    });
  }

  getStatusColor = (status: string) => status === 'PENDING' ? 'accent' : (status === 'APPROVED' ? 'primary' : 'warn');
}