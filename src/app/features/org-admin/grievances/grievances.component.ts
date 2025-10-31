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
import { MatChipsModule } from '@angular/material/chips';
import { OrgAdminGrievanceService, ResolveGrievanceRequest } from '../../../core/services/org-admin-grievance.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Grievance } from '../../../core/models/grievance.models';

@Component({
  selector: 'app-grievances',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule ],
  templateUrl: './grievances.component.html',
  styleUrls: ['./grievances.component.css']
})
export class GrievancesComponent implements OnInit {
  @ViewChild('resolveDialogTemplate') resolveDialogTemplate!: TemplateRef<any>;

  displayedColumns: string[] = ['employeeName', 'period', 'message', 'status', 'actions'];
  dataSource: Grievance[] = [];
  isLoading = true;
  
  resolveForm: FormGroup;
  selectedGrievance: Grievance | null = null;
  months: string[] = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  constructor(
    private grievanceService: OrgAdminGrievanceService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.resolveForm = this.fb.group({
      status: ['', Validators.required],
      remark: ['', Validators.required],
    });
  }

  ngOnInit(): void { this.loadGrievances(); }

  loadGrievances(): void {
    this.isLoading = true;
    this.grievanceService.getGrievancesForMyOrg().subscribe({
      next: (data) => {
        // Show pending grievances first
        this.dataSource = data.sort((a, b) => (a.status === 'PENDING' ? -1 : 1) - (b.status === 'PENDING' ? -1 : 1));
        this.isLoading = false;
      },
      error: () => { this.notificationService.showError('Failed to load grievances.'); this.isLoading = false; }
    });
  }

  openResolveDialog(grievance: Grievance): void {
    this.selectedGrievance = grievance;
    this.resolveForm.reset();
    
    this.dialog.open(this.resolveDialogTemplate).afterClosed().subscribe(result => {
      if (result && this.selectedGrievance) {
        const payload: ResolveGrievanceRequest = this.resolveForm.value;
        this.grievanceService.resolveGrievance(this.selectedGrievance.grievanceId, payload).subscribe({
          next: () => {
            this.notificationService.showSuccess('Grievance has been updated.');
            this.loadGrievances();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to update grievance.')
        });
      }
    });
  }

  getStatusColor = (status: string) => status === 'PENDING' ? 'accent' : (status.includes('REJECTED') ? 'warn' : 'primary');
}