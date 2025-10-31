// import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { MatTableModule } from '@angular/material/table';
// import { MatButtonModule } from '@angular/material/button';
// import { MatIconModule } from '@angular/material/icon';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { MatInputModule } from '@angular/material/input';
// import { MatSelectModule } from '@angular/material/select';
// import { MatExpansionModule } from '@angular/material/expansion';
// import { MatListModule } from '@angular/material/list';
// import { MatChipsModule } from '@angular/material/chips';
// import { PayrollService } from '../../../core/services/payroll.service';
// import { NotificationService } from '../../../core/services/notification.service';
// import { PayrollBatchResponse } from '../../../core/models/payroll.models';

// @Component({
//   selector: 'app-payroll',
//   standalone: true,
//   imports: [ CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatExpansionModule, MatListModule, MatChipsModule ],
//   templateUrl: './payroll.component.html',
//   styleUrls: ['./payroll.component.css']
// })
// export class PayrollComponent implements OnInit {
//   @ViewChild('payrollDialogTemplate') payrollDialogTemplate!: TemplateRef<any>;

//   dataSource: PayrollBatchResponse[] = [];
//   isLoading = true;
//   payrollForm: FormGroup;
//   months: { value: number; viewValue: string; }[] = Array.from({length: 12}, (_, i) => ({ value: i + 1, viewValue: new Date(0, i).toLocaleString('en-US', { month: 'long' }) }));
//   years: number[] = [new Date().getFullYear(), new Date().getFullYear() - 1];
  
//   constructor(
//     private payrollService: PayrollService,
//     private notificationService: NotificationService,
//     private dialog: MatDialog,
//     private fb: FormBuilder
//   ) {
//     this.payrollForm = this.fb.group({
//       month: ['', Validators.required],
//       year: ['', Validators.required],
//      batchNumber: [1, [Validators.required, Validators.min(1)]]
     
//     });
//   }

//   ngOnInit(): void { this.loadBatches(); }

//   loadBatches(): void {
//     this.isLoading = true;
//     this.payrollService.getMyPayrollBatches().subscribe({
//       next: (data) => { this.dataSource = data.sort((a,b) => b.batchId - a.batchId); this.isLoading = false; },
//       error: () => { this.notificationService.showError('Failed to load payroll batches.'); this.isLoading = false; }
//     });
//   }

//   openInitiatePayrollDialog(): void {
//     this.payrollForm.reset({ batchNumber: 1 });
//     this.dialog.open(this.payrollDialogTemplate).afterClosed().subscribe(result => {
//       if (result) {
//         this.payrollService.initiatePayroll(this.payrollForm.value).subscribe({
//           next: () => {
//             this.notificationService.showSuccess('Payroll batch initiated and sent for approval.');
//             this.loadBatches();
//           },
//           error: (err) => this.notificationService.showError(err.error?.message || 'Failed to initiate payroll.')
//         });
//       }
//     });
//   }
  

//   getStatusColor = (status: string) => status === 'INITIATED' ? 'accent' : (status === 'APPROVED' ? 'primary' : 'warn');
// }
import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { PayrollService } from '../../../core/services/payroll.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PayrollBatchResponse } from '../../../core/models/payroll.models';

@Component({
  selector: 'app-payroll',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatExpansionModule, MatListModule, MatChipsModule ],
  templateUrl: './payroll.component.html',
  styleUrls: ['./payroll.component.css']
})
export class PayrollComponent implements OnInit {
  @ViewChild('payrollDialogTemplate') payrollDialogTemplate!: TemplateRef<any>;

  dataSource: PayrollBatchResponse[] = [];
  isLoading = true;
  payrollForm: FormGroup;
  months: { value: number; viewValue: string; }[] = Array.from({length: 12}, (_, i) => ({ value: i + 1, viewValue: new Date(0, i).toLocaleString('en-US', { month: 'long' }) }));
  years: number[] = [new Date().getFullYear(), new Date().getFullYear() - 1];
  
  constructor(
    private payrollService: PayrollService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    // Reverted form to only include month and year
    this.payrollForm = this.fb.group({
      month: ['', Validators.required],
      year: ['', Validators.required]
    });
  }

  ngOnInit(): void { this.loadBatches(); }

  loadBatches(): void {
    this.isLoading = true;
    this.payrollService.getMyPayrollBatches().subscribe({
      next: (data) => { 
        this.dataSource = data.sort((a,b) => b.batchId - a.batchId); 
        this.isLoading = false; 
      },
      error: () => { 
        this.notificationService.showError('Failed to load payroll batches.'); 
        this.isLoading = false; 
      }
    });
  }

  openInitiatePayrollDialog(): void {
    this.payrollForm.reset(); // Simple form reset
    this.dialog.open(this.payrollDialogTemplate).afterClosed().subscribe(result => {
      if (result) {
        this.payrollService.initiatePayroll(this.payrollForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Payroll batch initiated and sent for bank approval.');
            this.loadBatches();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to initiate payroll.')
        });
      }
    });
  }

  getStatusColor = (status: string) => status === 'INITIATED' ? 'accent' : (status === 'APPROVED' ? 'primary' : 'warn');
}