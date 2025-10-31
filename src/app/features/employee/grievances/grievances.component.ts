import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { GrievanceService } from '../../../core/services/grievance.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Grievance } from '../../../core/models/grievance.models';

@Component({
  selector: 'app-grievances',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatChipsModule,
    MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule
  ],
  templateUrl: './grievances.component.html',
  styleUrls: ['./grievances.component.css']
})
export class GrievancesComponent implements OnInit {
  @ViewChild('grievanceDialogTemplate') grievanceDialogTemplate!: TemplateRef<any>;
  
  displayedColumns: string[] = ['period', 'message', 'status', 'remark'];
  dataSource: Grievance[] = [];
  isLoading = true;
  grievanceForm: FormGroup;

  // For the dropdowns in the dialog
  months = [
    { value: 1, viewValue: 'January' }, { value: 2, viewValue: 'February' }, { value: 3, viewValue: 'March' },
    { value: 4, viewValue: 'April' }, { value: 5, viewValue: 'May' }, { value: 6, viewValue: 'June' },
    { value: 7, viewValue: 'July' }, { value: 8, viewValue: 'August' }, { value: 9, viewValue: 'September' },
    { value: 10, viewValue: 'October' }, { value: 11, viewValue: 'November' }, { value: 12, viewValue: 'December' },
  ];
  years: number[] = this.getRecentYears();

  constructor(
    private grievanceService: GrievanceService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.grievanceForm = this.fb.group({
      month: ['', Validators.required],
      year: ['', Validators.required],
      message: ['', [Validators.required, Validators.maxLength(250)]]
    });
  }

  ngOnInit(): void {
    this.loadGrievances();
  }

  loadGrievances(): void {
    this.isLoading = true;
    this.grievanceService.getMyGrievances().subscribe({
      next: (data) => {
        this.dataSource = data;
        this.isLoading = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load grievances.');
        this.isLoading = false;
      }
    });
  }

  openRaiseGrievanceDialog(): void {
    this.grievanceForm.reset();
    const dialogRef = this.dialog.open(this.grievanceDialogTemplate);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.grievanceService.raiseGrievance(this.grievanceForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Grievance submitted successfully.');
            this.loadGrievances();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to submit grievance.')
        });
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'PENDING': return 'accent';
      case 'APPROVED':
      case 'RESOLVED': return 'primary';
      case 'REJECTED': return 'warn';
      default: return '';
    }
  }

  private getRecentYears(): number[] {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - i);
  }
  
  getMonthName(monthNumber: number): string {
    return this.months.find(m => m.value === monthNumber)?.viewValue || '';
  }
}