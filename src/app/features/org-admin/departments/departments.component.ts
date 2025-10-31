import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { OrgService } from '../../../core/services/org.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Department } from '../../../core/models/department.models';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule,
    ReactiveFormsModule, MatFormFieldModule, MatInputModule
  ],
  templateUrl: './departments.component.html',
  styleUrls: ['./departments.component.css']
})
export class DepartmentsComponent implements OnInit {
  @ViewChild('departmentDialogTemplate') departmentDialogTemplate!: TemplateRef<any>;
  
  displayedColumns: string[] = [ 'name'];
  dataSource: Department[] = [];
  isLoading = true;
  departmentForm: FormGroup;

  constructor(
    private orgService: OrgService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.departmentForm = this.fb.group({
      name: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.isLoading = true;
    this.orgService.getDepartments().subscribe({
      next: (data) => {
        this.dataSource = data;
        this.isLoading = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load departments.');
        this.isLoading = false;
      }
    });
  }

  openAddDepartmentDialog(): void {
    this.departmentForm.reset();
    const dialogRef = this.dialog.open(this.departmentDialogTemplate);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.orgService.createDepartment(this.departmentForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Department created successfully!');
            this.loadDepartments();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to create department.')
        });
      }
    });
  }
}