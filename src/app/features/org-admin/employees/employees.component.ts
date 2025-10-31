import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EmployeeService } from '../../../core/services/employee.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Employee } from '../../../core/models/employee.models';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { OrgService } from '../../../core/services/org.service';
import { Department } from '../../../core/models/department.models';
import { JobRole } from '../../../core/models/role.models';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule,
    ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTooltipModule
  ],
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.css']
})
export class EmployeesComponent implements OnInit {
  @ViewChild('employeeDialogTemplate') employeeDialogTemplate!: TemplateRef<any>;

  //displayedColumns: string[] = [ 'name', 'email', 'status', 'kycDocumentUrl', 'actions'];
  displayedColumns: string[] = [ 'name', 'email', 'status', 'remarks', 'kycDocumentUrl', 'actions'];
  dataSource: Employee[] = [];
  isLoading = true;
  
  employeeForm!: FormGroup;
  departments: Department[] = [];
  roles: JobRole[] = [];
  selectedFile: File | null = null;

  constructor(
    private employeeService: EmployeeService,
    private orgService: OrgService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.initForm();
  }

  initForm(): void {
    this.employeeForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      deptName: ['', Validators.required],
      roleName: ['', Validators.required],
      kycDoc: [null, Validators.required]
    });

    this.employeeForm.get('deptName')?.valueChanges.subscribe(deptName => {
      this.employeeForm.get('roleName')?.reset();
      this.roles = [];
      const selectedDept = this.departments.find(d => d.name === deptName);
      if (selectedDept) {
        this.orgService.getRolesByDepartment(selectedDept.deptId).subscribe(roles => this.roles = roles);
      }
    });
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        this.dataSource = data;
        this.isLoading = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load employees.');
        this.isLoading = false;
      }
    });
  }

  openAddEmployeeDialog(): void {
    this.employeeForm.reset();
    this.selectedFile = null;
    this.orgService.getDepartments().subscribe(depts => this.departments = depts);

    const dialogRef = this.dialog.open(this.employeeDialogTemplate, { width: '500px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.createEmployee();
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.selectedFile = input.files[0];
      this.employeeForm.patchValue({ kycDoc: this.selectedFile });
    }
  }

  createEmployee(): void {
    if (this.employeeForm.invalid) {
      this.notificationService.showError("Please fill all required fields.");
      return;
    }
    if (!this.selectedFile) {
      this.notificationService.showError("KYC Document is required.");
      return;
    }

    const formData = new FormData();
    Object.keys(this.employeeForm.controls).forEach(key => {
      if (key !== 'kycDoc') {
        formData.append(key, this.employeeForm.get(key)?.value);
      }
    });
    formData.append('kycDoc', this.selectedFile, this.selectedFile.name);

    console.log("Submitting Employee FormData to backend. Values:");
    formData.forEach((value, key) => {
      // CORRECTED CONSOLE LOG SYNTAX
      console.log(`- ${key}:`, value);
    });
    
    this.employeeService.createEmployee(formData).subscribe({
      next: () => {
        this.notificationService.showSuccess('Employee creation request sent for approval.');
        this.dialog.closeAll(); // Close the dialog on success
        this.loadEmployees();
      },
      error: (err) => {
        console.error("❌ ERROR creating employee:", err);
        this.notificationService.showError(err.error?.message || 'Failed to create employee. Check console for details.');
      }
    });
  }

  onDeleteEmployee(empId: number, empName: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Employee',
        message: `Are you sure you want to permanently delete ${empName}? This action cannot be undone.`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.employeeService.deleteEmployee(empId).subscribe({
          next: () => {
            this.notificationService.showSuccess(`Employee ${empName} has been deleted.`);
            this.loadEmployees(); // Refresh the table
          },
          error: (err) => {
            this.notificationService.showError(err.error?.message || 'Failed to delete employee.');
          }
        });
      }
    });
  }
}