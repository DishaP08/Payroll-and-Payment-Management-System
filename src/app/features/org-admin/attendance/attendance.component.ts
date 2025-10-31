import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AttendanceService } from '../../../core/services/attendance.service';
import { EmployeeService } from '../../../core/services/employee.service'; // To get employees
import { NotificationService } from '../../../core/services/notification.service';
import { Employee } from '../../../core/models/employee.models';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatProgressSpinnerModule ],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css']
})
export class AttendanceComponent implements OnInit {
  attendanceForm: FormGroup;
  employees: Employee[] = [];
  isLoadingEmployees = true;
  isSubmitting = false;

  months = [
    { value: 1, viewValue: 'January' }, { value: 2, viewValue: 'February' }, { value: 3, viewValue: 'March' },
    { value: 4, viewValue: 'April' }, { value: 5, viewValue: 'May' }, { value: 6, viewValue: 'June' },
    { value: 7, viewValue: 'July' }, { value: 8, viewValue: 'August' }, { value: 9, viewValue: 'September' },
    { value: 10, viewValue: 'October' }, { value: 11, viewValue: 'November' }, { value: 12, viewValue: 'December' },
  ];
  years: number[] = [new Date().getFullYear(), new Date().getFullYear() - 1];

  constructor(
    private fb: FormBuilder,
    private attendanceService: AttendanceService,
    private employeeService: EmployeeService,
    private notificationService: NotificationService
  ) {
    this.attendanceForm = this.fb.group({
      empId: ['', Validators.required],
      month: ['', Validators.required],
      year: ['', Validators.required],
     // totalHoursWorked: ['', [Validators.required, Validators.min(0)]],
       totalHoursWorked: ['', [Validators.required, Validators.min(0), Validators.max(160)]],
    });
  }

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoadingEmployees = true;
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        // We only want to mark attendance for active employees
        this.employees = data.filter(emp => emp.status === 'ACTIVE');
        this.isLoadingEmployees = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load employees for selection.');
        this.isLoadingEmployees = false;
      }
    });
  }

  onSubmit(): void {
    if (this.attendanceForm.invalid) {
      this.notificationService.showError('Please fill out all fields correctly.');
      return;
    }

    this.isSubmitting = true;
    this.attendanceService.markMonthlyHours(this.attendanceForm.value).subscribe({
      next: () => {
        this.notificationService.showSuccess('Attendance marked successfully!');
        this.attendanceForm.reset();
        // This clears validation errors and resets the form state
        Object.keys(this.attendanceForm.controls).forEach(key => {
            this.attendanceForm.get(key)?.setErrors(null) ;
        });
        this.isSubmitting = false;
      },
      error: (err) => {
        this.notificationService.showError(err.error?.message || 'Failed to mark attendance.');
        this.isSubmitting = false;
      }
    });
  }
}