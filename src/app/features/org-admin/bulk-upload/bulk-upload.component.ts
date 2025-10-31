import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { EmployeeService } from '../../../core/services/employee.service';
import { NotificationService } from '../../../core/services/notification.service';

export interface BulkEmployeeResponse {
  empId: number | null;
  name: string;
  status: string;
  reason: string;
}

@Component({
  selector: 'app-bulk-upload',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatChipsModule ],
  templateUrl: './bulk-upload.component.html',
  styleUrls: ['./bulk-upload.component.css']
})
export class BulkUploadComponent {
  uploadForm: FormGroup;
  csvFile: File | null = null;
  zipFile: File | null = null;
  isSubmitting = false;

  // For results table
  results: BulkEmployeeResponse[] = [];
  displayedColumns: string[] = ['name', 'status', 'reason'];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private notificationService: NotificationService
  ) {
    this.uploadForm = this.fb.group({
      csvFile: [null, Validators.required],
      zipFile: [null, Validators.required]
    });
  }

  onFileSelected(event: Event, fileType: 'csv' | 'zip'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (fileType === 'csv') {
      this.csvFile = file;
      this.uploadForm.patchValue({ csvFile: file });
    } else {
      this.zipFile = file;
      this.uploadForm.patchValue({ zipFile: file });
    }
  }

  onSubmit(): void {
    if (this.uploadForm.invalid) {
      this.notificationService.showError('Please select both a CSV and a ZIP file.');
      return;
    }

    this.isSubmitting = true;
    this.results = [];
    const formData = new FormData();
    formData.append('csvFile', this.csvFile!);
    formData.append('zipFile', this.zipFile!);

    this.employeeService.bulkUpload(formData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.results = response;
        const successCount = response.filter(r => r.status === 'CREATED').length;
        this.notificationService.showSuccess(`Bulk upload processed. ${successCount} employees created successfully.`);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.notificationService.showError(err.error?.message || 'Bulk upload failed.');
      }
    });
  }
  
  getStatusColor(status: string): string {
    if (status === 'CREATED') return 'primary';
    if (status === 'SKIPPED') return 'accent';
    return 'warn';
  }
}