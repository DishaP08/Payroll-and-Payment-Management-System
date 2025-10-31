import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core'; // Import OnDestroy
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { OrgService } from '../../../core/services/org.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Department } from '../../../core/models/department.models';
import { JobRole } from '../../../core/models/role.models';
// --- ADD THESE IMPORTS for the reactive logic ---
import { Subject } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [
    CommonModule, MatListModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule
  ],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.css']
})
export class RolesComponent implements OnInit, OnDestroy { // Implement OnDestroy
  @ViewChild('roleDialogTemplate') roleDialogTemplate!: TemplateRef<any>;

  departments: Department[] = [];
  roles: JobRole[] = [];
  selectedDepartment: Department | null = null;
  isLoadingDepts = true;
  isLoadingRoles = false;
  
  roleForm: FormGroup;
  displayedColumns: string[] = ['name', 'basicSalary', 'hra', 'da', 'pf', 'allowances'];

  // --- ADD THIS for managing the subscription ---
  private unsubscribe$ = new Subject<void>();

  constructor(
    private orgService: OrgService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.roleForm = this.fb.group({
      deptName: ['', Validators.required],
      name: ['', Validators.required],
      basicSalary: [0, [Validators.required, Validators.min(0)]],
      hra: [{ value: 0, disabled: true }, [Validators.required, Validators.min(0)]],
      da: [{ value: 0, disabled: true }, [Validators.required, Validators.min(0)]],
      pf: [{ value: 0, disabled: true }, [Validators.required, Validators.min(0)]],
      allowances: [{ value: 0, disabled: true }, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.loadDepartments();
    // --- THE FIX: Call the method to set up auto-calculation ---
    this.setupAutoCalculations();
  }
  
  // --- ADD THIS LIFECYCLE HOOK to prevent memory leaks ---
  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  // --- ADD THIS NEW METHOD for the core logic ---
  private setupAutoCalculations(): void {
    this.roleForm.get('basicSalary')?.valueChanges
      .pipe(
        debounceTime(400), // Wait for 400ms after user stops typing
        takeUntil(this.unsubscribe$) // Automatically unsubscribe on component destruction
      )
      .subscribe(basicSalary => {
        const basic = Number(basicSalary) || 0;

        if (basic > 0) {
            const hra = Math.round(basic * 0.40);       // 40%
            const da = Math.round(basic * 0.15);        // 15%
            const allowances = Math.round(basic * 0.10);  // 10%
            const pf = Math.round(basic * 0.12);        // 12%

            // Use patchValue to update the disabled fields
            this.roleForm.patchValue({ hra, da, allowances, pf });
        } else {
            // If basic salary is 0 or empty, reset the other fields
            this.roleForm.patchValue({ hra: 0, da: 0, allowances: 0, pf: 0 });
        }
      });
  }

  loadDepartments(): void {
    this.isLoadingDepts = true;
    this.orgService.getDepartments().subscribe({
      next: (data) => {
        this.departments = data;
        this.isLoadingDepts = false;
        if (data.length > 0) {
          this.onSelectDepartment(data[0]);
        }
      },
      error: () => this.notificationService.showError('Failed to load departments.')
    });
  }

  onSelectDepartment(department: Department): void {
    this.selectedDepartment = department;
    this.isLoadingRoles = true;
    this.roles = [];
    this.orgService.getRolesByDepartment(department.deptId).subscribe({
      next: (data) => {
        this.roles = data;
        this.isLoadingRoles = false;
      },
      error: () => this.notificationService.showError('Failed to load roles for this department.')
    });
  }

  openAddRoleDialog(): void {
    this.roleForm.reset();
    this.roleForm.patchValue({ deptName: this.selectedDepartment?.name });

    this.dialog.open(this.roleDialogTemplate, { width: '600px' }).afterClosed().subscribe(result => {
      if (result) {
        // Since the calculated fields are disabled, getRawValue() is needed to include them in the submission
        this.orgService.createRole(this.roleForm.getRawValue()).subscribe({
          next: () => {
            this.notificationService.showSuccess('Role created successfully.');
            if (this.selectedDepartment) {
              this.onSelectDepartment(this.selectedDepartment);
            }
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to create role.')
        });
      }
    });
  }
}