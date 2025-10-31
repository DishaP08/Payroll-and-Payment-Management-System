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
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { OrgAdminProjectService } from '../../../core/services/org-admin-project.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Project } from '../../../core/models/project.models';
import { ClientPaymentRequest } from '../../../core/models/payment.models';

@Component({
  selector: 'app-client-projects',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatTabsModule, MatChipsModule
  ],
  templateUrl: './client-projects.component.html',
  styleUrls: ['./client-projects.component.css']
})
export class ClientProjectsComponent implements OnInit {
  @ViewChild('paymentDialogTemplate') paymentDialogTemplate!: TemplateRef<any>;

  // --- Data Sources for Tables ---
  // This will now ONLY show projects that need action (are PENDING)
  pendingProjectDataSource: Project[] = [];
  
  // This will show ALL payment requests for a complete history
  paymentDataSource: ClientPaymentRequest[] = [];

  // --- Loading Flags ---
  isProjectsLoading = true;
  isPaymentsLoading = true;
  
  // --- Form and Dialog Properties ---
  paymentForm: FormGroup;
  selectedProject: Project | null = null;
  
  // --- Table Column Definitions ---
  projectColumns: string[] = ['projectTitle', 'clientName', 'estimatedAmount', 'status', 'actions'];
  paymentColumns: string[] = ['projectTitle', 'clientName', 'amount', 'status','remarks', 'requestDate'];

  constructor(
    private orgProjectService: OrgAdminProjectService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.paymentForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(1)]],
      clientId: ['', Validators.required],
      projectId: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadPayments();
  }

  loadProjects(): void {
    this.isProjectsLoading = true;
    this.orgProjectService.getProjectsForMyOrg().subscribe({
      next: (allProjects) => {
        // THE FIX: Filter the results to only show PENDING projects in the main action tab.
        this.pendingProjectDataSource = allProjects.filter(p => p.statuss === 'PENDING');
        this.isProjectsLoading = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load client projects.');
        this.isProjectsLoading = false;
      }
    });
  }

  loadPayments(): void {
    this.isPaymentsLoading = true;
    this.orgProjectService.getPaymentsForMyOrg().subscribe({
      next: (data) => {
        // Sort by date to show the most recent payment requests first
        this.paymentDataSource = data.sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
        this.isPaymentsLoading = false;
      },
      error: () => {
        this.notificationService.showError('Failed to load payment requests.');
        this.isPaymentsLoading = false;
      }
    });
  }

  openPaymentRequestDialog(project: Project): void {
    this.selectedProject = project;
    this.paymentForm.reset();
    
    // As per previous fix, ensure your Project DTO includes clientId
    const clientId = (project as any).clientId;
    if (!clientId) {
        this.notificationService.showError("Error: Project is missing Client ID. Cannot create payment request.");
        return;
    }

    this.paymentForm.patchValue({
      projectId: project.projectId,
      clientId: clientId
    });
    
    this.dialog.open(this.paymentDialogTemplate).afterClosed().subscribe(result => {
      if (result) {
        this.orgProjectService.createPaymentRequest(this.paymentForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Payment request sent to client.');
            this.loadPayments(); // Refresh the payments tab to show the new PENDING request
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to create payment request.')
        });
      }
    });
  }
  
  // Helper for status chips
  getStatusColor = (status: string) => status === 'PENDING' ? 'accent' : (status === 'APPROVED' ? 'primary' : 'warn');
}