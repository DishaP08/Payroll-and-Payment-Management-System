import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip'; // Import Tooltip
import { VendorService } from '../../../core/services/vendor.service';
import { NotificationService } from '../../../core/services/notification.service';
import { VendorPaymentRequest } from '../../../core/models/payment.models';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatChipsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatTooltipModule // Add Tooltip
  ],
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.css']
})
export class PaymentsComponent implements OnInit {
  @ViewChild('paymentDialogTemplate') paymentDialogTemplate!: TemplateRef<any>;

  displayedColumns: string[] = ['purpose', 'amount', 'status','reason'];
  dataSource: VendorPaymentRequest[] = [];
  isLoading = true;
  paymentForm: FormGroup;

  constructor(
    private vendorService: VendorService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.paymentForm = this.fb.group({
      purpose: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void { this.loadPayments(); }

  loadPayments(): void {
    this.isLoading = true;
    this.vendorService.getMyPayments().subscribe({
      next: (data) => {
        // Sort by ID descending to show the newest requests first
        this.dataSource = data.sort((a, b) => b.paymentId - a.paymentId);
        this.isLoading = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load payment history.');
        this.isLoading = false;
      }
    });
  }

  openAddPaymentDialog(): void {
    this.paymentForm.reset();
    this.dialog.open(this.paymentDialogTemplate).afterClosed().subscribe(result => {
      if (result) {
        this.vendorService.createPaymentRequest(this.paymentForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Payment request submitted successfully.');
            this.loadPayments();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Submission failed.')
        });
      }
    });
  }

  // Updated logic to handle more statuses
  getStatusColor(status: string): string {
    if (status?.includes('REJECTED')) {
      return 'warn'; // Red for any kind of rejection
    }
    if (status === 'PENDING') {
      return 'accent'; // Yellow/Orange for pending
    }
    if (status === 'PAID') {
        return 'primary'; // Or a custom green color
    }
    return 'primary'; // Blue for approved, paid, etc.
  }
}